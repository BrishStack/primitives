// Writes the second half of each guide from the source: its parts, their options, and the attributes they set.
//   npm run guides            after a change of a component
//   npm run guides -- --check says which guides are not up to date, or miss words
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readFacts } from './facts.mjs';
import * as words from './words.mjs';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const MARK = '<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->';
/** Every part has these. A sentence says so once. */
const COMMON = new Set(['as', 'render']);

const missing = [];
const code = (text) => `\`${text}\``;
const cell = (text) => text.replaceAll('|', '\\|');
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');
/** The words for `Select.Root.value`, or `Root.value`, or `value`. */
const lookup = (all, name) => {
  const names = name.split('.');
  return names.map((_, from) => all[names.slice(from).join('.')]).find((found) => found !== undefined);
};

/** A type as people read it. */
function kind(name, type) {
  if (name === 'onSelect' && type.startsWith('(false')) return code('(event) => void');
  if (type === '(value: never) => void') return code('(value) => void');
  if (type === 'Placement') return '`top`, `right`, `bottom`, `left`, each also with `-start` or `-end`';
  if (type.includes('readonly Renderable[]')) return 'text or elements';
  const names = type.split(' | ');
  if (names.every((each) => /^(?:'[^']*'|\d+)$/.test(each))) return names.map(code).join(', ');
  if (/^Partial<Record</.test(type))
    return code(`{ ${[...type.matchAll(/'(\w+)'/g)].map(([, each]) => each).join(', ')} }`);
  if (type.startsWith('{')) return code(`{ ${/^\{ (\w+)/.exec(type)[1]} }`);
  if (!type.includes('=>')) return names.map(code).join(' or ');
  if (type.startsWith('number |')) return '`number` or `(index) => number`';
  const [, takes, gives] = /^\((.*?)\) => ([\s\S]+)$/.exec(type);
  const short = [...takes.matchAll(/(?:^|, )(\w+)\??: /g)].map(([, each]) => each).join(', ');
  return code(`(${short}) => ${gives === 'Renderable' ? 'elements' : gives.split(' | ')[0]}`);
}

const asDefault = (value) => (/^(?:true|false|\[\]|-?[\d.]+|'.*')$/.test(value) ? code(value) : value);

/** What it holds comes first, then what is there at first, then what runs when it changes. */
const HELD = ['value', 'checked', 'pressed', 'open', 'page', 'index', 'size', 'expanded', 'inputValue'];
const placeOf = (name) => {
  const held = HELD.findIndex((each) => {
    const Each = each[0].toUpperCase() + each.slice(1);
    return [each, `default${Each}`, `on${Each}Change`].includes(name);
  });
  const step = /^on/.test(name) ? 2 : /^default/.test(name) ? 1 : 0;
  return held < 0 ? HELD.length * 3 : held * 3 + step;
};

function optionsOf(part) {
  return part.options
    .filter(({ name }) => !COMMON.has(name) && !words.without.has(`${part.name}.${name}`))
    .filter(({ name }) => name !== 'children' || words.options[`${part.name}.children`])
    .sort((a, b) => placeOf(a.name) - placeOf(b.name))
    .map(({ name, type, isOptional, about }) => {
      const found = lookup(words.options, `${part.name}.${name}`);
      if (!found && !about) missing.push(`no words for the option ${part.name}.${name}`);
      const [text, value] = found ?? [about, ''];
      return [code(name), kind(name, type), isOptional ? asDefault(value) : 'needed', text];
    });
}

const showAttribute = ({ name, values }) => {
  const plain = values.map((value) => /^'(.*)'$/.exec(value)?.[1]);
  // The compiler gives them by the alphabet: `closed` before `open`.
  if (plain.length === 2 && ['closed', 'off'].includes(plain[0])) plain.reverse();
  if (name === 'data-range') plain.splice(0, 4, 'start', 'middle', 'end', 'only');
  if (plain.includes(undefined) || plain.join() === '') return code(name);
  // `false` and `true` say nothing that the name does not.
  if (name.startsWith('aria-') && plain.every((value) => ['true', 'false', 'mixed'].includes(value))) return code(name);
  if (plain.length === 1) return code(`${name}="${plain[0]}"`);
  return `${code(name)} (${plain.map(code).join(', ')})`;
};

function attributesOf(part) {
  const rows = [];
  part.elements.forEach(({ tag, attributes }, index) => {
    const role = attributes.find(({ name }) => name === 'role')?.values[0].slice(1, -1);
    const never = words.never[part.name.split('.').at(-1)]?.[role] ?? [];
    const own = attributes
      .filter(({ name }) => !never.includes(name))
      .map((each) =>
        each.name === 'role' && words.roles[part.name] ? { ...each, values: [`'${words.roles[part.name]}'`] } : each,
      );
    const forStyle = [
      ...own.filter(({ name }) => name.startsWith('data-')).map(showAttribute),
      ...(index ? [] : (words.variablesOf[part.name] ?? [])).map(code),
    ];
    const forReaders = own.filter(({ name }) => !name.startsWith('data-')).map(showAttribute);
    if (!forStyle.length && !forReaders.length) return;
    rows.push([
      index ? `${/^[aeio]/.test(tag) ? 'an' : 'a'} ${code(tag)} in it` : code(part.name),
      forStyle.join(', '),
      forReaders.join(', '),
    ]);
  });
  return rows;
}

function write({ parts }) {
  const sections = [];
  const many = parts.length > 1;
  const draws = (part) => (part.elements[0] ? code(part.elements[0].tag) : 'nothing');
  if (many)
    sections.push(
      `## Parts\n\n${table(
        ['Part', 'Draws', 'What it is'],
        parts.map((part) => {
          const about = words.parts[part.name] ?? (part.about || lookup(words.parts, part.name));
          if (!about) missing.push(`no words for ${part.name}`);
          return [code(part.name), draws(part), about ?? ''];
        }),
      )}`,
    );
  const withOptions = parts.map((part) => [part, optionsOf(part)]).filter(([, rows]) => rows.length);
  const tables = withOptions.map(
    ([part, rows]) =>
      (many ? `### ${part.name}\n\n` : '') + table(['Option', 'Takes', 'Default', 'What it does'], rows),
  );
  const takes = many
    ? 'A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).'
    : parts[0].elements.length &&
      `It draws ${draws(parts[0])}, and takes all that this element takes, such as \`class\`, \`id\` and \`onClick\`. With \`as\` or \`render\` it draws [another element](dialog.md#another-element).`;
  sections.push(['## Options', ...tables, takes].filter(Boolean).join('\n\n'));

  if (parts.some(({ options }) => options.some(({ name }) => /^default[A-Z]/.test(name))))
    sections.push('Either the component keeps its state, or you do: [who keeps the state](state.md).');

  const rows = parts.flatMap(attributesOf);
  if (rows.length) {
    const text = rows.flat().join(' ');
    const unclear = [...Object.entries(words.attributes), ...Object.entries(words.variables)]
      .filter(([name]) => new RegExp(`\`${name}[\`=]`).test(text))
      .map(([name, about]) => `- ${code(name)}: ${about}.`);
    sections.push(
      [
        '## Attributes',
        'The parts set these. You style with the first, and screen readers read the second.',
        table(['Part', 'For your styles', 'For screen readers'], rows),
        unclear.join('\n'),
      ]
        .filter(Boolean)
        .join('\n\n'),
    );
  }
  return sections.join('\n\n');
}

const isCheck = process.argv.includes('--check');
const old = [];
for (const facts of readFacts()) {
  for (const part of facts.parts) {
    const first = words.first[part.name];
    if (first) part.elements.sort((a, b) => (b.tag === first) - (a.tag === first));
  }
  // It comes from `web`.
  if (facts.name === 'portal') continue;
  const file = at(`../docs/${facts.name}.md`);
  const text = readFileSync(file, 'utf8');
  const [own] = text.split(MARK);
  const next = `${own.trimEnd()}\n\n${MARK}\n\n${write(facts)}\n`;
  if (next === text) continue;
  if (isCheck) old.push(facts.name);
  else writeFileSync(file, next);
}
if (missing.length) console.error([...new Set(missing)].join('\n'));
if (old.length) console.error(`Run \`npm run guides\`. Not up to date: ${old.join(', ')}`);
if (missing.length || old.length) process.exitCode = 1;
