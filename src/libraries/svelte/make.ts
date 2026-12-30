import type { Component, Snippet } from 'svelte';
import type { SvelteHTMLElements } from 'svelte/elements';
import type { AnyPart, AnyPiece, Description, Nested, OwnOf, Part } from '../../internal/describe.js';
import NestedFile from './Nested.svelte';
import PartFile from './Part.svelte';
import RootFile from './Root.svelte';

/** What every part accepts besides its element's own props: the tag to render, or a snippet that renders. */
export interface PartExtras {
  /** A tag name or a component to render instead of the part's default element. */
  as?: string | Component<never> | undefined;
  /** Renders the element yourself: it receives the part's props, and spreads them where they belong. */
  render?: Snippet<[props: Record<string, unknown>]> | undefined;
}
type ChildrenOf<Own> = Own extends { children: (...given: infer Given) => unknown }
  ? { children: Snippet<Given> }
  : { children?: Snippet };
/** `before` is the one option, besides the children, that is something to show. */
type Before<Own> = 'before' extends keyof Own ? { before?: Snippet } : unknown;
/** `bind:open` for each `open` that has an `onOpenChange`. */
type Bound<Own> = {
  [K in keyof Own & string]: `on${Capitalize<K>}Change` extends keyof Own ? K : never;
}[keyof Own & string];
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<OwnOf<P>, 'children' | 'before'> &
        Before<OwnOf<P>> &
        ChildrenOf<OwnOf<P>> &
        (Tag extends ''
          ? unknown
          : Omit<SvelteHTMLElements[Tag], keyof OwnOf<P> | keyof PartExtras | 'children'> & PartExtras)
    : P extends Nested<infer Left, infer RootPart>
      ? Omit<Left, 'children'> &
          ChildrenOf<Left> &
          (RootPart extends AnyPart ? Omit<PropsOf<RootPart>, keyof Left | keyof OwnOf<RootPart>> : unknown)
      : never;
type RootPropsOf<Root, P> = Omit<Root, 'children'> &
  ChildrenOf<Root> &
  (P extends AnyPart ? Omit<PropsOf<P>, keyof Root> : unknown);
type Made<Props, Own> = Component<Props & Record<never, never>, Record<never, never>, Bound<Own>>;

/** The parts of a component as Svelte components. */
export type SvelteParts<Root, Parts, RootPart> = ('Root' extends keyof Parts
  ? unknown
  : { Root: Made<RootPropsOf<Root, RootPart>, Root> }) & {
  [Name in keyof Parts]: Made<
    PropsOf<Parts[Name]>,
    Parts[Name] extends Nested<infer Left, infer _R> ? Left : OwnOf<Parts[Name]>
  >;
};

type AnyFile = (place: unknown, user: object) => unknown;
/** A component file with some of its props filled in. A Svelte component is a function of a place and the props. */
const fill =
  (file: unknown, given: object): AnyFile =>
  (place, user) =>
    (file as AnyFile)(place, { ...given, user });

/** Makes the parts of a component from its description. */
export function svelteParts<Root extends object, Parts extends Record<string, AnyPiece>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): SvelteParts<Root, Parts, RootPart> {
  const { name, near, family = name, parts } = description;
  const made: Record<string, AnyFile> = { Root: fill(RootFile, { of: description }) };
  for (const [key, piece] of Object.entries(parts))
    made[key] = fill('of' in piece ? NestedFile : PartFile, { piece, name, family, near });
  return made as unknown as SvelteParts<Root, Parts, RootPart>;
}

/** A component of one part. */
export const sveltePart = <Root extends object, RootPart>(
  description: Description<Root, Record<never, AnyPiece>, RootPart>,
): SvelteParts<Root, unknown, RootPart>['Root'] => svelteParts(description).Root as never;
