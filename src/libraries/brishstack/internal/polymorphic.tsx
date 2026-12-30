import { type Component, type Renderable, splitProps } from '@brishstack/js';
import type { JSX } from '@brishstack/js/jsx-runtime';
import { Dynamic } from '@brishstack/web';

/** What every part accepts besides its element's own props: the tag to render, or a function that renders. */
export interface PolymorphicOptions {
  /** A tag name or a component to render instead of the part's default element. */
  as?: string | Component<never> | undefined;
  /** Renders the element yourself: it receives the part's props, and spreads them where they belong. */
  render?: ((props: Record<string, unknown>) => Renderable) | undefined;
}

/** The props of a part that renders the element `K`. */
export type PartProps<K extends keyof JSX.IntrinsicElements> = JSX.IntrinsicElements[K] & PolymorphicOptions;

// `Dynamic`'s overloads take a tag name or a component, not "one of the two", which is what `as` is.
const Element = Dynamic as unknown as Component<{ component: string | Component<never> } & Record<string, unknown>>;

/**
 * Renders a part: `render(props)` when it is given, otherwise `as` (or `tag`) with the props, through
 * `Dynamic`. Reactive props stay reactive in both.
 */
export function Polymorphic(props: { tag: string } & PolymorphicOptions & Record<string, unknown>): Renderable {
  const [own, rest] = splitProps(props, ['tag', 'as', 'render']);
  const render = own.render;
  if (render) return render(rest);
  return <Element component={own.as ?? own.tag} {...rest} />;
}
