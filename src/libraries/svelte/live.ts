import { createRoot, effect, signal, untrack } from '@brishstack/signals';
import { getContext, onDestroy, setContext, untrack as untrackSvelte } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { createSubscriber } from 'svelte/reactivity';
import type { AnyPart, Around } from '../../internal/describe.js';
import type { Direction } from '../../internal/direction.js';
import { isSame } from '../../internal/same.js';
import { styleText } from '../../internal/style.js';
import { createTold, type Ref } from '../../internal/told.js';

export type Props = Record<string, unknown>;

/** Neither our signals nor those of Svelte are followed. */
export const quietly = <T>(read: () => T): T => untrack(() => untrackSvelte(read));

/** What our signals say, for a template or a `$derived`, which then follows it. Handlers count as the same. */
export function useLive(read: () => Props): () => Props {
  let kept: Props | undefined;
  const now = () => {
    const next = quietly(() => ({ ...read() }));
    if (!kept || !isSame(kept, next)) kept = next;
    return kept;
  };
  const follow = createSubscriber((update) =>
    createRoot((stop) => {
      effect(() => {
        // Reads every getter, and so follows them all.
        untrackSvelte(() => void { ...read() });
        const before = kept;
        // Svelte lets nobody change something while it draws, unless it is not looking.
        if (before && now() !== before) untrackSvelte(update);
      });
      return stop;
    }),
  );
  return () => {
    follow();
    return now();
  };
}

/** Makes something with a place of its own for its effects, and ends it with the component. */
export function useMade<T>(id: string, make: () => T): T {
  const [value, stop] = createRoot((stop) => [quietly(make), stop] as const, { prefix: `${id}-` });
  onDestroy(stop);
  return value;
}

/** What the user puts inside a part, with what it gets: `{#snippet children(day)}`. */
export interface Shown {
  snippet: unknown;
  given: unknown[];
}
const SHOWN = ['children', 'before'];

/** The props, so that what was made from them once still follows them, and the `$effect` that tells of a change. */
export function useOptions(user: Props): [view: Props, tell: () => () => void] {
  const [follow, changed] = signal({});
  let isFirst = true;
  const tell = () => {
    for (const key of Object.keys(user)) if (!SHOWN.includes(key)) void user[key];
    const first = isFirst;
    isFirst = false;
    return () => {
      if (!first) untrackSvelte(() => changed({}));
    };
  };
  const view = new Proxy({} as Props, {
    get(_, key: string) {
      if (SHOWN.includes(key))
        return key in user ? (...given: unknown[]) => ({ snippet: user[key], given }) : undefined;
      follow();
      const value = untrackSvelte(() => user[key]);
      const handler = /^on([A-Z]\w*)Change$/.exec(key)?.[1];
      if (!handler) return value;
      // `bind:open` for an `open` that has an `onOpenChange`.
      const name = handler[0]!.toLowerCase() + handler.slice(1);
      if (!Object.getOwnPropertyDescriptor(user, name)?.set) return value;
      return (...given: unknown[]) => {
        user[name] = given[0];
        (value as ((...given: unknown[]) => void) | undefined)?.(...given);
      };
    },
    has: (_, key) => key in user,
  });
  return [view, tell];
}

/** Our props over the user's, with the handlers of both. `skip` are options of ours, which are not for the element. */
export function over(
  base: Props,
  user: Props,
  { yields, last }: Partial<AnyPart>,
  skip: readonly string[] = [],
): Props {
  const all: Record<string | symbol, unknown> = {};
  // With the symbols: `{@attach …}` is one.
  for (const key of Reflect.ownKeys(user))
    if (typeof key === 'symbol' || !(skip.includes(key) || key.startsWith('$$'))) all[key] = user[key as string];
  for (const [name, value] of Object.entries(base)) {
    if (name === 'ref') continue;
    if (name.startsWith('on')) {
      // `onclick`, as Svelte has it, for our `onClick`.
      const key = name.toLowerCase();
      const yours = all[key] as ((event: Event) => void) | undefined;
      // The user's handler first; it can stop ours with `preventDefault()`.
      all[key] = (event: Event) => {
        yours?.(event);
        if (!event.defaultPrevented) (value as (event: Event) => void)(event);
      };
    } else if (name === 'style') {
      const yours = styleText(user.style);
      all.style = last ? `${yours};${value}` : `${value}${yours}`;
    } else if (!yields?.includes(name) || user[name] === undefined) all[name] = value;
  }
  return all as Props;
}

const told = /* @__PURE__ */ createTold(queueMicrotask);
/** Tells `ref` of the element once it is on the page with what is in it, and before it goes. Goes among the props. */
export function attached(ref: Ref): Props {
  if (!ref) return {};
  return {
    [createAttachmentKey()]: (el: HTMLElement) => untrackSvelte(() => told(ref, el)),
  };
}

/** Puts a box at the end of the page. */
export const toBody = (box: HTMLElement): (() => void) => {
  document.body.append(box);
  return () => box.remove();
};

/** One key for each family of components, and for each thing that a part `provides`. */
const keyOf = (name: string) => Symbol.for(`@brishstack/primitives/${name}`);
export const take = (name: string): unknown => getContext(keyOf(name));
export const give = (name: string, value: unknown): unknown => setContext(keyOf(name), value);

export const DIRECTION = 'direction';
export const LOCALE = 'locale';
/** What is around a component, for `create` and for each part. */
export const useAround = (near: string | undefined): Around => ({
  direction: (take(DIRECTION) as (() => Direction) | undefined) ?? (() => 'ltr'),
  locale: (take(LOCALE) as (() => string | undefined) | undefined) ?? (() => undefined),
  near: near === undefined ? undefined : take(near),
});

/** Elements that can hold nothing. */
export const isEmpty = (tag: string): boolean =>
  /^(?:area|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/.test(tag);
