// What the source says about each component: its parts, the element each draws, their options with the comment above
// each, and the attributes they set. `guides.mjs` writes it into the guides, so that these are never wrong.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { API } from 'typescript/sync';

const root = fileURLToPath(new URL('..', import.meta.url));
const ALIAS = 2 ** 21;
const OPTIONAL = 2 ** 24;
const CALL = 0;
/** Whole types, with 'one quote'. */
const FLAGS = 1 | (2 ** 28);
/** What a style or a screen reader sees. `data-bs-` is between the parts. */
const SEEN = /^(?:data-(?!bs-)|aria-|role$)/;

/** Shared code, and an adapter for each other library. */
const OTHER = new Set('core internal menu positioning angular preact react solid svelte vue'.split(' '));
export const folders = readdirSync(`${root}src`, { withFileTypes: true })
  .filter((each) => each.isDirectory() && !OTHER.has(each.name))
  .map(({ name }) => name);

export function readFacts() {
  const api = new API();
  const config = `${root}tsconfig.json`;
  const { checker, program } = api.createSnapshot({ openProjects: [config] }).getConfiguredProject(config);
  const line = (text) => text.replace(/\s+/g, ' ').trim();
  const isOurs = (symbol) => symbol.declarations.some(({ path }) => path.includes('/primitives/src/'));
  const isOfMenus = (symbol) => !!symbol.declarations?.some(({ path }) => path.includes('/src/menu/'));
  const typeText = (type) => {
    const text = checker.typeToString(checker.getNonNullableType(type), undefined, FLAGS);
    // A name of ours for a list of words says nothing to the reader.
    const words = /^(?!Placement$)[A-Z]\w+$/.test(text) && checker.getNonNullableType(type).getTypes?.();
    return words ? words.map((each) => checker.typeToString(each, undefined, FLAGS)).join(' | ') : text;
  };
  const real = (symbol) => (symbol && symbol.flags & ALIAS ? checker.getAliasedSymbol(symbol) : symbol);

  const typeOf = (type, key) => {
    const found = checker.getPropertiesOfType(type).find((each) => each.name === key);
    return found && checker.getNonNullableType(checker.getTypeOfSymbol(found));
  };
  const returned = (type) => checker.getReturnTypeOfSignature(checker.getSignaturesOfType(type, CALL)[0]);
  /** The types in `A | B`. */
  const each = (type) => type.getTypes?.() ?? [type];

  /** The elements of a part, by the type of what `draw` gives: `Drawn` in `src/internal/describe.ts`. */
  const elementsOf = (tag, drawn) => {
    const found = [];
    const add = (tag, type) => {
      const props = typeOf(type, 'props');
      const attributes = (props ? checker.getPropertiesOfType(props) : [])
        .filter(({ name }) => SEEN.test(name))
        .map((each) => ({ name: each.name, values: typeText(checker.getTypeOfSymbol(each)).split(' | ') }))
        .filter(({ values }) => !['undefined', 'never'].includes(values[0]));
      if (tag) found.push({ tag, attributes });
      for (const key of ['inside', 'after']) {
        const list = typeOf(type, key);
        for (const one of list ? each(list) : []) {
          // Not `never`, for a part of a union that has none.
          if (!typeOf(one, 'length')) continue;
          for (const what of each(checker.getTypeArguments(one)[0])) inner(what);
        }
      }
    };
    const inner = (type) => {
      if (typeOf(type, 'each')) for (const one of each(returned(typeOf(type, 'draw')))) inner(one);
      const tag = typeOf(type, 'tag');
      // The input that a form reads is a `Node`, so its tag is any text.
      const name = tag && typeText(tag);
      if (name && name !== 'string' && name !== 'never') add(name.slice(1, -1), type);
    };
    for (const one of each(drawn)) add(tag, one);
    return found;
  };

  /** `dialogParts` for `Dialog`: a part of it, or its `Root`. */
  const described = (folder, component, name) => {
    const path = `${root}src/${folder}/describe.ts`;
    if (!existsSync(path)) return { elements: [], draws: [] };
    const all = checker
      .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(path)))
      .find((each) => each.name.toLowerCase() === `${component}parts`.toLowerCase());
    const type = checker.getTypeOfSymbol(all);
    const own = name && typeOf(typeOf(type, 'parts'), name);
    // A part that is the `Root` of another component.
    const other = own && typeOf(own, 'of');
    const made = other ? typeOf(other, 'root') : (own ?? typeOf(type, 'root'));
    if (!made || !typeOf(made, 'tag')) return { elements: [], draws: [] };
    const drawn = returned(typeOf(made, 'draw'));
    return {
      elements: elementsOf(typeText(typeOf(made, 'tag')).slice(1, -1), drawn),
      draws: ['when', 'inside', 'after', 'provide'].filter((key) => each(drawn).some((one) => typeOf(one, key))),
    };
  };

  const part = (name, symbol, folder) => {
    const type = checker.getTypeOfSymbol(symbol);
    const [signature] = checker.getSignaturesOfType(type, CALL);
    const [first] = signature?.getParameters() ?? [];
    return {
      name,
      about: line(
        type.getSymbol?.()?.getDocumentationComment(checker) || symbol.getDocumentationComment(checker) || '',
      ),
      options: first
        ? checker
            .getPropertiesOfType(checker.getTypeOfSymbol(first))
            .filter((each) => isOurs(each) && !each.name.startsWith('aria-'))
            .map((each) => ({
              name: each.name,
              about: line(each.getDocumentationComment(checker)),
              type: typeText(checker.getTypeOfSymbol(each)),
              isOptional: !!(each.flags & OPTIONAL),
            }))
        : [],
      ...(folder === 'direction'
        ? { elements: [{ tag: 'div', attributes: [] }], draws: [] }
        : described(folder, ...name.split('.'))),
    };
  };

  const facts = folders.map((name) => {
    const parts = [];
    const others = [];
    for (const symbol of checker.getExportsOfModule(
      checker.getSymbolAtLocation(program.getSourceFile(`${root}src/${name}/index.ts`)),
    )) {
      const own = real(symbol);
      if (!own.valueDeclaration) continue;
      const type = checker.getTypeOfSymbol(own);
      if (!/^[A-Z]/.test(symbol.name))
        others.push({ name: symbol.name, about: line(own.getDocumentationComment(checker)) });
      else if (checker.getSignaturesOfType(type, CALL).length) parts.push(part(symbol.name, own, name));
      else
        parts.push(
          ...checker
            .getPropertiesOfType(type)
            // Its own before those that all menus share, as they are written.
            .sort((a, b) => isOfMenus(a) - isOfMenus(b))
            .map((each) => part(`${symbol.name}.${each.name}`, each, name)),
        );
    }
    return { name, parts, others };
  });
  api.close?.();
  return facts;
}
