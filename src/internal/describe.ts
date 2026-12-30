/**
 * A component without a library: which parts it has, the element of each, and what `createX` puts on it. Every adapter
 * (`parts.tsx` of BrishStack, `/react`, `/vue`) makes its real parts from this, so behaviour is written once.
 */
import type { Direction } from './direction.js';

/** What a part puts on the page. Called once for each element, and read again when a signal in it changes. */
export interface Drawn {
  /**
   * The element's props, with getters for those that change. `ref` gets the element once it is on the page with what is
   * in it, and `undefined` when it goes. `style` is text, and goes in front of the user's.
   */
  props?: object | undefined;
  /** On the page only while this holds. */
  when?: (() => boolean) | undefined;
  /** Stays until its exit animation has ended. */
  leaves?: boolean | undefined;
  /** What is in the element, in place of its children. */
  inside?: readonly Inner[] | undefined;
  /** What comes beside the element, such as the input that a form reads. */
  after?: readonly Inner[] | undefined;
  /** What the parts inside this one get, in place of what `create` returned. */
  provide?: unknown;
}

/** Something inside a part: text, text that changes, an element, one of these for each item, or the user's own. */
export type Inner = string | (() => string | undefined) | Node | Each | Content;
export interface Node {
  /** `''` for only what is inside. */
  tag: string;
  props?: object | undefined;
  when?: (() => boolean) | undefined;
  inside?: readonly Inner[] | undefined;
}
export interface Each {
  // biome-ignore lint/suspicious/noExplicitAny: items of any kind.
  each: () => readonly any[];
  // biome-ignore lint/suspicious/noExplicitAny: items of any kind.
  draw: (item: any, at: () => number) => Inner;
  /** What tells two items apart. Default: their place. */
  // biome-ignore lint/suspicious/noExplicitAny: items of any kind.
  key?: ((item: any, at: number) => string) | undefined;
}
export interface Content {
  /** The user's children, or what their function gives. */
  content: () => unknown;
}

/** The user's children, for a part that has more inside it than these. */
export const childrenOf = (user: object): Content => ({ content: () => (user as { children?: unknown }).children });

export const each = <T, D extends Inner>(
  items: () => readonly T[],
  draw: (item: T, at: () => number) => D,
  key?: (item: T, at: number) => string,
) => ({ each: items, draw, key });

/** What is around a component, as the library at hand passes it down. */
export interface Around {
  direction: (() => Direction) | undefined;
  locale: () => string | undefined;
  /** What a part named in `near` provides. */
  near: unknown;
}

export interface Part<Api, Tag extends string, Own extends object, D extends Drawn = Drawn> extends PartOptions<Own> {
  /** `''` for a part without an element. */
  tag: Tag;
  draw: (api: Api, user: Own, around: Around) => D;
}

export interface PartOptions<Own extends object> {
  /** The options of the part itself, which are not for the element. */
  own?: readonly (keyof Own & string)[] | undefined;
  /** Props of ours that give way to the user's. */
  yields?: readonly string[] | undefined;
  /** The part it belongs in, when that is not `Root`: what that one provides has this name, in small letters. */
  within?: string | undefined;
  /** Our `style` goes after the user's. */
  last?: boolean | undefined;
  /** At the end of the page's body. */
  portal?: boolean | undefined;
  /** What it provides is for the parts and roots that name this in `near`. It needs no `Root` around it. */
  provides?: string | undefined;
}

/** A part with no options of its own. */
export function part<Tag extends string, Api, D extends Drawn>(
  tag: Tag,
  draw: (api: Api) => D,
  options?: PartOptions<object>,
): Part<Api, Tag, object, D>;
export function part<Tag extends string, Api, Own extends object, D extends Drawn>(
  tag: Tag,
  draw: (api: Api, user: Own, around: Around) => D,
  options?: PartOptions<Own>,
): Part<Api, Tag, Own, D>;
export function part(tag: string, draw: AnyPart['draw'], options?: object): AnyPart {
  return { tag, draw, ...options };
}

/** A part that is the `Root` of another component, with some of its props given by this one. */
export interface Nested<Root extends object = object, RootPart = unknown> {
  // biome-ignore lint/suspicious/noExplicitAny: any component.
  of: Description<Root, any, RootPart>;
  // biome-ignore lint/suspicious/noExplicitAny: what `create` returned.
  give: (api: any, user: any) => object;
  /** With this, it needs no `Root` around it. */
  provides?: string | undefined;
}
export function nested<Root extends object, RootPart>(
  // biome-ignore lint/suspicious/noExplicitAny: any component.
  of: Description<Root, any, RootPart>,
  give?: undefined,
  provides?: string,
): Nested<Root, RootPart>;
export function nested<Root extends object, Left extends object, RootPart>(
  // biome-ignore lint/suspicious/noExplicitAny: any component.
  of: Description<Root, any, RootPart>,
  // biome-ignore lint/suspicious/noExplicitAny: what `create` returned.
  give: (api: any, user: Left) => object,
  provides?: string,
): Nested<Left, RootPart>;
export function nested(of: unknown, give: Nested['give'] = () => ({}), provides?: string): Nested {
  return { of: of as Nested['of'], give, provides };
}

/** The options of a part. */
export type OwnOf<P> = P extends Part<infer _A, infer _T, infer Own> ? Own : never;

// biome-ignore lint/suspicious/noExplicitAny: any part of any component.
export type AnyPart = Part<any, string, any>;

// biome-ignore lint/suspicious/noExplicitAny: any part of any component.
export type AnyPiece = AnyPart | Nested<any, any>;

export interface Description<Root extends object, Parts extends Record<string, AnyPiece>, RootPart = unknown> {
  name: string;
  /** Components with the same word share their parts: a menu's items are the same in each kind of menu. Default: `name`. */
  family?: string | undefined;
  /** The part that provides something for this component, by its `provides`. */
  near?: string | undefined;
  /** `createX`. */
  // biome-ignore lint/suspicious/noExplicitAny: its options are made from the props of `Root`.
  create: (options: any) => any;
  /** Props of `Root` that `create` takes as functions, so that they stay live. */
  live: readonly (keyof Root & string)[];
  /** The element of `Root`, when it has one. */
  root?: RootPart | undefined;
  parts: Parts;
  /** Only a type: the props of `Root`. */
  props?: Root;
}

export const describe =
  <Root extends object>() =>
  <Parts extends Record<string, AnyPiece>, RootPart = undefined>(
    description: Description<Root, Parts, RootPart>,
  ): Description<Root, Parts, RootPart> =>
    description;

/** A component of one part. */
export const single = <Root extends object, Tag extends string, D extends Drawn>(
  name: string,
  root: Part<unknown, Tag, Root, D>,
) => describe<Root>()({ name, create: () => ({}), live: [], root, parts: {} });

/** The options of `create`, read from the props of `Root` when they are used. */
export const optionsOf = (live: readonly string[], user: Record<string, unknown>, around: Around): object =>
  new Proxy(
    {},
    {
      get(_, key: string) {
        if (key === 'direction' || key === 'near') return around[key];
        if (key === 'locale') return user.locale ?? around.locale();
        return live.includes(key) ? () => user[key] : user[key];
      },
    },
  );

/** A part for one of many, by its `value`. A library may use its element again for another, and it is then made anew. */
export const isItem = (piece: AnyPiece | undefined): boolean => {
  const own = (piece as Partial<AnyPart> | undefined)?.own ?? [];
  return own.includes('value') && !own.includes('defaultValue');
};

/** Throws for a part that is not where it belongs. */
export function belongs(name: string, piece: AnyPiece, api: unknown): void {
  const { within, provides } = piece as Partial<AnyPart>;
  if (provides || (api && (!within || within.toLowerCase() in (api as object)))) return;
  throw outside(name, within);
}
export const outside = (name: string, within = 'Root'): Error => {
  const one = `${/^[AEIO]/.test(name) ? 'an' : 'a'} ${name}`;
  return new Error(`@brishstack/primitives: ${one} part must be used inside <${name}.${within}>.`);
};
