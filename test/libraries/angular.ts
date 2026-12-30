/// <reference types="vite/client" />
import '@angular/compiler';
import type * as common from '@angular/common';
import type * as core from '@angular/core';
import type { AnyPart, AnyPiece, Description } from '../../src/internal/describe.js';
import { styleText } from '../../src/internal/style.js';
import type { H } from './each.js';

type Tree = Made | string | number | null | undefined | ((...given: unknown[]) => Tree) | Tree[];
class Made {
  constructor(
    readonly type: string | Written,
    readonly props: Record<string, unknown>,
    readonly children: Tree[],
  ) {}
}
interface Written {
  /** `DialogTrigger`. */
  name: string;
  tag: string;
}
export const h: H = (type, given, ...children) =>
  new Made(type as Written, (given ?? {}) as Record<string, unknown>, children as Tree[]);

/** `ui.Dialog.Trigger`, for `h`. */
export const ui: Record<string, object> = {};
const all = import.meta.glob<Record<string, Description<object, Record<string, AnyPiece>, AnyPart>>>(
  '../../src/components/*/describe.ts',
  { eager: true },
);
for (const { name, root, parts } of Object.values(all).flatMap((file) =>
  Object.values(file).filter((each) => each && typeof each === 'object' && 'parts' in each && 'name' in each),
)) {
  const written = (key: string, piece?: AnyPiece) => ({
    name: `${name}${key}`,
    tag: (piece && 'of' in piece ? (piece.of.root as AnyPart | undefined)?.tag : piece?.tag) || '',
  });
  const keys = Object.entries(parts).map(([key, piece]) => [key, written(key, piece)] as const);
  ui[name] = { ...written('Root', root), Root: written('Root', root), ...Object.fromEntries(keys) };
}

/** One of the two halves of Angular, with our parts for it. */
export interface Half {
  core: Pick<typeof core, 'Component'>;
  common: Pick<typeof common, 'NgComponentOutlet'>;
  parts: Record<string, unknown>;
}
type Part = core.Type<unknown> & { ɵdir?: Def; ɵcmp?: Def };
interface Def {
  inputs: object;
  outputs: object;
}
let count = 0;
const VOID = new Set(['img', 'input']);
const kebab = (name: string) => name.replace(/Root$/, '');

/** Writes what `h` made as a template: Angular has no function for that. */
export function componentOf(what: unknown, half: Half, selector = 'test-part'): core.Type<unknown> {
  const x: unknown[] = [];
  const keep = (value: unknown) => `x[${x.push(value) - 1}]`;
  const inner = (make: (...given: unknown[]) => Tree) => {
    const known = new Map<unknown, unknown>();
    const of = (given: unknown) => {
      if (!known.has(given)) known.set(given, componentOf(make(given), half));
      return known.get(given);
    };
    return `<ng-container *ngComponentOutlet="${keep(of)}(given)" />`;
  };
  const write = (tree: Tree): string => {
    if (Array.isArray(tree)) return tree.map(write).join('');
    if (tree === null || tree === undefined) return '';
    if (typeof tree === 'function') return inner(tree);
    if (!(tree instanceof Made)) return `{{ ${keep(tree)} }}`;
    const { type, props, children } = tree;
    const name = typeof type === 'string' ? '' : type.name;
    const part = half.parts[name] as Part | undefined;
    if (name && !part) throw new Error(`No ${name}`);
    const { inputs = {}, outputs = {} } = (part && (part.ɵcmp ?? part.ɵdir)) ?? {};
    const own: string[] = [];
    const rest: string[] = [];
    for (const [key, value] of Object.entries(props)) {
      const event = /^on([A-Z])(.*)/.exec(key);
      const output = event && event[1]!.toLowerCase() + event[2];
      if (key === 'key') continue;
      if (output && output in outputs) own.push(`(${output})="${keep(value)}($event)"`);
      else if (output) rest.push(`(${output.toLowerCase()})="${keep(value)}($event)"`);
      else if (key in inputs) own.push(`[${key}]="${keep(value)}"`);
      else rest.push(`${key}="${key === 'style' ? styleText(value) : String(value)}"`);
    }
    const selector = name && `bs${kebab(name)}`;
    const repeats = typeof children[0] === 'function' || name === 'TreeViewItem';
    const content = write(children);
    const template = `<ng-template let-given>${content}</ng-template>`;
    const tag = typeof type === 'string' ? type : type.tag || 'div';
    const element = (attributes: string[], content: string) =>
      `<${tag} ${attributes.join(' ')}>${VOID.has(tag) ? '' : `${content}</${tag}>`}`;
    let base = part;
    // The server's has another name when it is one file.
    while (base?.name && !/^_?Leaving\d*$/.test(base.name)) base = Object.getPrototypeOf(base) as Part;
    if (!base?.name) return element([selector, ...own, ...rest], repeats && children.length ? template : content);
    // A part without an element: what is in it comes at its place.
    if (typeof type !== 'string' && !type.tag)
      return `<ng-template ${[selector, ...own].join(' ')} let-given>${content}</ng-template>`;
    if (!own.length) return element([`*${selector}`, ...rest], content);
    const values = own.map((each) => each.replace('[value]', `[${selector}]`));
    if (values.join() === own.join()) values.unshift(selector);
    return `<ng-template ${values.join(' ')}>${element(rest, content)}</ng-template>`;
  };
  // Two with one name are not told apart.
  selector += `, test-${++count}`;
  const template = write(what as Tree);
  const parts = Object.values(half.parts).filter(
    (each) => typeof each === 'function' && ('ɵdir' in each || 'ɵcmp' in each),
  ) as unknown as core.Type<unknown>[];
  return half.core.Component({ selector, template, imports: [half.common.NgComponentOutlet, ...parts] })(
    class {
      x = x;
    },
  ) as core.Type<unknown>;
}
