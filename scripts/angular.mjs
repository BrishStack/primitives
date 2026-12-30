// Writes the parts for Angular, which wants a class for each, with its inputs and outputs. They come from the source,
// as the guides do. `--check` only says what is old. Run `npm run angular` after a change of a part or its options.
import { spawn } from 'node:child_process';
import { text as read } from 'node:stream/consumers';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { readFacts } from './facts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const isCheck = process.argv.includes('--check');
const temp = mkdtempSync(join(tmpdir(), 'brishstack-angular-'));
const facts = readFacts();
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

/** The descriptions themselves, for what no type says. */
const source = readFileSync(join(root, 'src/libraries/react/parts.ts'), 'utf8');
const folders = [...source.matchAll(/from '\.\.\/\.\.\/components\/(.*?)\/describe\.js'/g)].map(([, folder]) => folder);
await build({
  stdin: {
    contents: folders
      .map((folder) => `export { ${camel(folder)}Parts } from './src/components/${folder}/describe.ts';`)
      .join('\n'),
    resolveDir: root,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(temp, 'parts.mjs'),
  logLevel: 'error',
});
const descriptions = await import(pathToFileURL(join(temp, 'parts.mjs')).href);
rmSync(temp, { recursive: true });

const files = {};
const exported = [];
for (const folder of folders) {
  const { parts } = facts.find(({ name }) => name === folder);
  const own = `${camel(folder)}Parts`;
  const description = descriptions[own];
  const { name, family = name } = description;
  const used = new Set();
  const make = new Set();
  const classes = [];
  for (const part of parts) {
    const [component, key = 'Root'] = part.name.split('.');
    if (component !== name) continue;
    const isRoot = !(key in description.parts);
    const piece = isRoot ? description.root : description.parts[key];
    const inner = piece?.of?.root ?? piece;
    const has = (what) => part.draws.includes(what);
    const isRepeated = part.options.some((each) => each.name === 'children' && /^\(\w+/.test(each.type));
    const isLeaving = has('when') || !!inner?.portal || (isRepeated && !inner.tag);
    const base = isLeaving
      ? 'Leaving'
      : has('inside')
        ? isRepeated || name === 'TreeView'
          ? 'Repeated'
          : 'Filled'
        : 'Piece';
    make.add(base);
    // It is an option of ours beside that of the element, which hides ours.
    if (inner?.own?.includes('disabled') && !part.options.some((each) => each.name === 'disabled'))
      part.options.push({ name: 'disabled', about: '', type: 'boolean', isOptional: true });
    const isComponent = base === 'Filled' || base === 'Repeated';
    const selector = `bs${name}${key === 'Root' ? '' : key}`;
    const lines = [];
    for (const { name: option, type, isOptional, about } of part.options) {
      if (['as', 'render', 'children'].includes(option)) continue;
      const of = `<typeof ${own}, '${key}', '${option}'>`;
      const text = about ? `  /** ${about} */\n` : '';
      if (/^on[A-Z]/.test(option)) {
        used.add('output');
        make.add('Told');
        lines.push(`${text}  readonly ${option[2].toLowerCase()}${option.slice(3)} = output<Told${of}>();`);
        continue;
      }
      used.add('input');
      if (option === 'before') {
        used.add('TemplateRef');
        lines.push(`${text}  readonly before = input<TemplateRef<unknown>>();`);
        continue;
      }
      make.add('Option');
      const kinds = type.split(' | ');
      const turn = kinds.includes('boolean') ? 'toBoolean' : type === 'number' ? 'toNumber' : undefined;
      if (turn) make.add(turn);
      if (isLeaving && option === 'value') {
        // `*bsTabsContent="'a'"`
        lines.push(`${text}  readonly value = input<Option${of}>(undefined, { alias: '${selector}' });`);
        continue;
      }
      const isNeeded = !isOptional && !isLeaving;
      const takes = `${turn === 'toBoolean' ? 'Flag' : 'Digits'}${of}`;
      if (turn) make.add(takes.split('<')[0]);
      if (!turn) lines.push(`${text}  readonly ${option} = input${isNeeded ? '.required' : ''}<Option${of}>();`);
      else
        lines.push(
          isNeeded
            ? `${text}  readonly ${option} = input.required<Option${of}, ${takes}>({ transform: ${turn} });`
            : `${text}  readonly ${option} = input<Option${of}, ${takes}>(undefined, { transform: ${turn} });`,
        );
    }
    const keys = new Set(isRoot || piece.of ? [piece?.of?.family ?? piece?.of?.name ?? family] : []);
    if (has('provide')) keys.add(inner?.provides ?? family);
    if (keys.size) make.add('provides');
    used.add(isComponent ? 'Component' : 'Directive');
    if (isComponent) make.add('INSIDE').add('PARTS_OF_INNER');
    const className = `${name}${key}`;
    classes.push([
      className,
      `${part.about ? `/** ${part.about} */\n` : ''}@${isComponent ? 'Component' : 'Directive'}({
  selector: '[${selector}]',${isComponent ? '\n  template: INSIDE,\n  imports: [PARTS_OF_INNER],' : ''}${
    keys.size ? `\n  providers: provides(() => ${className}, ${[...keys].map((each) => `'${each}'`).join(', ')}),` : ''
  }
})
export class ${className} extends ${base} {
  protected readonly $of = [${own}, '${key}'] as const;
${lines.join('\n')}
}`,
    ]);
  }
  const about = new RegExp(`\\n(/\\*\\* [^\\n]* \\*/)\\nexport const ${name} = `).exec(source);
  files[`src/libraries/angular/${folder}.ts`] = `// Written by \`npm run angular\`, from \`src/components/${folder}\`.
import { ${[...used].sort().join(', ')} } from '@angular/core';
import { ${own} } from '../../components/${folder}/describe.js';
import { ${[...make]
    .sort()
    .map((each) => (['Digits', 'Flag', 'Option', 'Told'].includes(each) ? `type ${each}` : each))
    .join(', ')} } from './make.js';

${classes.map(([, text]) => text).join('\n\n')}

${about ? `${about[1]}\n` : ''}export const ${name} = [${classes.map(([each]) => each).join(', ')}] as const;
`;
  exported.push(`export * from './${folder}.js';`);
}
files['src/libraries/angular/parts.ts'] = `// Written by \`npm run angular\`.\n${exported.join('\n')}\n`;

const old = [];
const biome = join(root, 'node_modules/.bin/biome');
const formatted = await Promise.all(
  Object.entries(files).map(async ([file, text]) => {
    const child = spawn(biome, ['check', '--write', `--stdin-file-path=${file}`], { cwd: root });
    child.stdin.end(text);
    return [file, await read(child.stdout)];
  }),
);
for (const [file, next] of formatted) {
  let now;
  try {
    now = readFileSync(join(root, file), 'utf8');
  } catch {}
  if (now === next) continue;
  old.push(file);
  if (!isCheck) writeFileSync(join(root, file), next);
}
if (old.length) console.log(`${isCheck ? 'Old, run `npm run angular`' : 'Written'}: ${old.join(', ')}`);
if (old.length && isCheck) process.exitCode = 1;
