/**
 * A component without a library: which parts it has, the element of each, and what `createX` puts on it. Every adapter
 * (`parts.tsx` of BrishStack, `/react`, `/vue`) makes its real parts from this, so behaviour is written once.
 */

/** What a part puts on the page. Called once for each element, and read again when a signal in it changes. */
export interface Drawn {
  /**
   * The element's props, with getters for those that change. `ref` gets the element once it is on the page with what is
   * in it, and `undefined` when it goes.
   */
  props: object;
  /** On the page only while this holds. */
  when?: (() => boolean) | undefined;
  /** Stays until its exit animation has ended. */
  leaves?: boolean | undefined;
  /** The text of the part, in place of its children. */
  text?: (() => string | undefined) | undefined;
}

export interface Part<Api, Tag extends string, Own extends object, D extends Drawn = Drawn> extends PartOptions<Own> {
  tag: Tag;
  draw: (api: Api, user: Own) => D;
}

export interface PartOptions<Own extends object> {
  /** The options of the part itself, which are not for the element. */
  own?: readonly (keyof Own & string)[] | undefined;
  /** Props of ours that give way to the user's. */
  yields?: readonly string[] | undefined;
  /** At the end of the page's body. */
  portal?: boolean | undefined;
}

/** A part with no options of its own. */
export function part<Tag extends string, Api, D extends Drawn>(
  tag: Tag,
  draw: (api: Api) => D,
  options?: PartOptions<object>,
): Part<Api, Tag, object, D>;
export function part<Tag extends string, Api, Own extends object, D extends Drawn>(
  tag: Tag,
  draw: (api: Api, user: Own) => D,
  options?: PartOptions<Own>,
): Part<Api, Tag, Own, D>;
export function part(tag: string, draw: AnyPart['draw'], options?: object): AnyPart {
  return { tag, draw, ...options };
}

/** The options of a part. */
export type OwnOf<P> = P extends Part<infer _A, infer _T, infer Own> ? Own : never;

// biome-ignore lint/suspicious/noExplicitAny: any part of any component.
export type AnyPart = Part<any, string, any>;

export interface Description<Root extends object, Parts extends Record<string, AnyPart>, RootPart = unknown> {
  name: string;
  /** `createX`. */
  // biome-ignore lint/suspicious/noExplicitAny: its options are made from the props of `Root`.
  create: (options: any) => any;
  /** Props of `Root` that `create` takes as functions, so that they stay live. */
  live: readonly (keyof Root & string)[];
  /** The element of `Root`, when it has one. */
  root?: RootPart | undefined;
  /** The value for a form, while `Root` has a `name`. */
  // biome-ignore lint/suspicious/noExplicitAny: what `create` returned.
  form?: ((api: any, user: Root & { name?: string | undefined }) => FormField) | undefined;
  parts: Parts;
  /** Only a type: the props of `Root`. */
  props?: Root;
}

export interface FormField {
  value: string;
  required: boolean | undefined;
  disabled: boolean | undefined;
}

export const describe =
  <Root extends object>() =>
  <Parts extends Record<string, AnyPart>, RootPart = undefined>(
    description: Description<Root, Parts, RootPart>,
  ): Description<Root, Parts, RootPart> =>
    description;

/** The options of `create`, read from the props of `Root` when they are used. */
export const optionsOf = (live: readonly string[], user: Record<string, unknown>, direction: unknown): object =>
  new Proxy(
    {},
    {
      get: (_, key: string) => (key === 'direction' ? direction : live.includes(key) ? () => user[key] : user[key]),
    },
  );

/** Thrown by a part that has no `Root` around it. */
export const outside = (name: string): Error => {
  const one = `${/^[AEIO]/.test(name) ? 'an' : 'a'} ${name}`;
  return new Error(`@brishstack/primitives: ${one} part must be used inside <${name}.Root>.`);
};

/** `aria-hidden` and unseen, but still part of a form. */
export const HIDDEN =
  'position:absolute;width:1px;height:1px;margin:-1px;opacity:0;pointer-events:none;overflow:hidden;';
