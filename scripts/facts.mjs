// What the source says about each component: its parts, the element each draws, their options with the comment above
// each, and the attributes they set. `guides.mjs` writes it into the guides, so that these are never wrong.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SyntaxKind } from 'typescript/ast';
import { API } from 'typescript/sync';

const root = fileURLToPath(new URL('..', import.meta.url));
const ALIAS = 2 ** 21;
const OPTIONAL = 2 ** 24;
const CALL = 0;
/** Whole types, with 'one quote'. */
const FLAGS = 1 | (2 ** 28);
/** What a style or a screen reader sees. `data-bs-` is between the parts. */
const SEEN = /^(?:data-(?!bs-)|aria-|role$)/;

/** The hidden inputs behind a component. */
const FORM = new Set(['FormInput', 'FormValue']);

export const folders = readdirSync(`${root}src`, { withFileTypes: true })
  .filter((each) => each.isDirectory() && !['core', 'internal', 'menu', 'positioning', 'react'].includes(each.name))
  .map(({ name }) => name);

export function readFacts() {
  const api = new API();
  const config = `${root}tsconfig.json`;
  const { checker, program } = api.createSnapshot({ openProjects: [config] }).getConfiguredProject(config);
  const line = (text) => text.replace(/\s+/g, ' ').trim();
  const isOurs = (symbol) => symbol.declarations.some(({ path }) => path.includes('/primitives/src/'));
  const typeText = (type) => {
    const text = checker.typeToString(checker.getNonNullableType(type), undefined, FLAGS);
    // A name of ours for a list of words says nothing to the reader.
    const words = /^(?!Placement$)[A-Z]\w+$/.test(text) && checker.getNonNullableType(type).getTypes?.();
    return words ? words.map((each) => checker.typeToString(each, undefined, FLAGS)).join(' | ') : text;
  };
  const real = (symbol) => (symbol && symbol.flags & ALIAS ? checker.getAliasedSymbol(symbol) : symbol);

  /** The files of ours, with the functions of each by name. */
  const functions = new Map();
  const functionsOf = (path) => {
    if (!functions.has(path)) {
      const found = new Map();
      program.getSourceFile(path).forEachChild((node) => {
        if (node.kind === SyntaxKind.FunctionDeclaration && node.name) found.set(node.name.text, node);
        // `Increment: stepper('…')`: the function that makes the part.
        if (node.kind === SyntaxKind.VariableStatement)
          for (const each of node.declarationList.declarations)
            if (each.initializer?.kind === SyntaxKind.ArrowFunction && each.initializer.body.name)
              found.set(each.initializer.body.name.text, each.initializer);
      });
      functions.set(path, found);
    }
    return functions.get(path);
  };
  const declared = (symbol) => {
    const handle = real(symbol)?.declarations.find(({ path }) => path.includes('/primitives/src/'));
    return handle && functionsOf(handle.path).get(real(symbol).name);
  };

  /** The elements that a part draws, each with its attributes, also through other functions of ours. */
  const drawn = (node, seen = new Set()) => {
    const elements = [];
    if (!node || seen.has(node)) return elements;
    seen.add(node);
    const add = (element, name, value) => {
      const old = element.attributes.find((each) => each.name === name);
      if (!old) element.attributes.push({ name, values: value.split(' | ') });
      else for (const each of value.split(' | ')) if (!old.values.includes(each)) old.values.push(each);
    };
    const textOf = (node) =>
      node.kind === SyntaxKind.StringLiteral ? `'${node.text}'` : typeText(checker.getTypeAtLocation(node));
    const read = (at, name) => {
      const element = { tag: name, attributes: [] };
      for (const attribute of at.attributes.properties) {
        if (attribute.kind === SyntaxKind.JsxSpreadAttribute) {
          for (const each of checker.getPropertiesOfType(checker.getTypeAtLocation(attribute.expression)))
            if (SEEN.test(each.name) && isOurs(each)) add(element, each.name, typeText(checker.getTypeOfSymbol(each)));
        } else {
          const value = attribute.initializer?.expression ?? attribute.initializer;
          if (attribute.name.text === 'tag') element.tag = value.text;
          else if (attribute.name.text === 'type' && value.text === 'hidden') element.isHidden = true;
          else if (SEEN.test(attribute.name.text)) add(element, attribute.name.text, textOf(value));
        }
      }
      return element;
    };
    const visit = (at) => {
      if (at.kind === SyntaxKind.JsxOpeningElement || at.kind === SyntaxKind.JsxSelfClosingElement) {
        const { tagName } = at;
        const name = tagName.text ?? tagName.name.text;
        if (name === 'Polymorphic' || /^[a-z]/.test(name)) elements.push(read(at, name));
        else if (!FORM.has(name)) {
          const [first, ...more] = drawn(declared(checker.getSymbolAtLocation(tagName.name ?? tagName)), seen);
          if (first) {
            // What the outer one gives goes on the element of the inner one.
            const given = read(at);
            first.tag ??= given.tag;
            for (const each of given.attributes)
              if (first.attributes.some(({ name, values }) => name === each.name && values[0] === 'string'))
                first.attributes.find(({ name }) => name === each.name).values = each.values;
              else add(first, each.name, each.values.join(' | '));
            elements.push(first, ...more);
          }
        }
      }
      at.forEachChild(visit);
    };
    node.forEachChild(visit);
    // The same element drawn in two places is one to the reader.
    const found = [];
    const namesOf = ({ attributes }) =>
      attributes.map(({ name, values }) => (name === 'role' ? values[0] : name)).join();
    for (const element of elements) {
      if (element.isHidden) continue;
      const same = found.find((each) => each.tag === element.tag && namesOf(each) === namesOf(element));
      if (!same) found.push(element);
      else for (const each of element.attributes) add(same, each.name, each.values.join(' | '));
    }
    return found;
  };

  /** The element of a part that is made from the description in `describe.ts`. */
  const described = (folder, name) => {
    const path = `${root}src/${folder}/describe.ts`;
    if (!existsSync(path)) return [];
    const typeOf = (type, key) => {
      const found = checker.getPropertiesOfType(type).find((each) => each.name === key);
      return found && checker.getNonNullableType(checker.getTypeOfSymbol(found));
    };
    const [all] = checker
      .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(path)))
      .filter((each) => each.name.endsWith('Parts'));
    const one = typeOf(checker.getTypeOfSymbol(all), name === 'Root' ? 'root' : 'parts');
    const made = name === 'Root' ? one : one && typeOf(one, name);
    const tag = made && typeOf(made, 'tag');
    if (!tag) return [];
    const [draw] = checker.getSignaturesOfType(typeOf(made, 'draw'), CALL);
    const attributes = checker
      .getPropertiesOfType(typeOf(checker.getReturnTypeOfSignature(draw), 'props'))
      .filter((each) => SEEN.test(each.name))
      .map((each) => ({ name: each.name, values: typeText(checker.getTypeOfSymbol(each)).split(' | ') }));
    return [{ tag: typeText(tag).slice(1, -1), attributes }];
  };

  /** An alert dialog and a popover have some parts of a dialog. */
  const shared = (folder, name) => {
    const own = described(folder, name);
    return own.length || name === 'Root' ? own : described('dialog', name);
  };

  const part = (name, symbol, folder) => {
    const type = checker.getTypeOfSymbol(symbol);
    const [signature] = checker.getSignaturesOfType(type, CALL);
    const [first] = signature?.getParameters() ?? [];
    // `{ Root, Error: FieldError }`: the function is behind the name.
    const itself = declared(type.getSymbol?.() ?? symbol) ?? declared(symbol);
    return {
      name,
      about: line(
        type.getSymbol?.()?.getDocumentationComment(checker) || symbol.getDocumentationComment(checker) || '',
      ),
      options: first
        ? checker
            .getPropertiesOfType(checker.getTypeOfSymbol(first))
            .filter(isOurs)
            .map((each) => ({
              name: each.name,
              about: line(each.getDocumentationComment(checker)),
              type: typeText(checker.getTypeOfSymbol(each)),
              isOptional: !!(each.flags & OPTIONAL),
            }))
        : [],
      elements: itself ? drawn(itself) : shared(folder, name.split('.')[1]),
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
        for (const each of checker.getPropertiesOfType(type))
          parts.push(part(`${symbol.name}.${each.name}`, each, name));
    }
    return { name, parts, others };
  });
  api.close?.();
  return facts;
}
