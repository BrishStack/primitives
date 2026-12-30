import { createRoot, effect, memo, signal, untrack } from '@brishstack/signals';
import { dynamic, isServer, type JSX, Portal } from '@solidjs/web';
import {
  type Component,
  type Context,
  createComponent,
  createContext,
  createEffect,
  createMemo,
  createRenderEffect,
  createSignal,
  createUniqueId,
  type Element as Drawing,
  For,
  isStatic,
  merge,
  omit,
  onCleanup,
  onFlush,
  onSettled,
  untrack as untrackSolid,
  useContext,
} from 'solid-js';
import {
  type AnyPart,
  type AnyPiece,
  type Around,
  belongs,
  type Description,
  type Each,
  type Inner,
  type Nested,
  type Node,
  optionsOf,
  type OwnOf,
  type Part,
  isItem,
} from '../../internal/describe.js';
import type { Direction } from '../../internal/direction.js';
import { createPresence } from '../../internal/presence.js';
import { isSame } from '../../internal/same.js';
import { styleText } from '../../internal/style.js';
import { createTold, type Ref } from '../../internal/told.js';

type Props = Record<string, unknown>;

/** What every part accepts besides its element's own props: the tag to render, or a function that renders. */
export interface PartExtras {
  /** A tag name or a component to render instead of the part's default element. */
  as?: string | Component<never> | undefined;
  /** Renders the element yourself: it receives the part's props, and spreads them where they belong. */
  render?: ((props: Props) => Drawing) | undefined;
}
type ChildrenOf<Own> = Own extends { children: (...given: infer Given) => unknown }
  ? { children: (...given: Given) => Drawing }
  : { children?: Drawing };
/** `before` is the one option, besides the children, that is something to show. */
type Before<Own> = 'before' extends keyof Own ? { before?: Drawing } : unknown;
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<OwnOf<P>, 'children' | 'before'> &
        Before<OwnOf<P>> &
        ChildrenOf<OwnOf<P>> &
        (Tag extends ''
          ? unknown
          : Omit<
              JSX.IntrinsicElements[Tag & keyof JSX.IntrinsicElements],
              keyof OwnOf<P> | keyof PartExtras | 'children'
            > &
              PartExtras)
    : P extends Nested<infer Left, infer RootPart>
      ? Omit<Left, 'children'> &
          ChildrenOf<Left> &
          (RootPart extends AnyPart ? Omit<PropsOf<RootPart>, keyof Left | keyof OwnOf<RootPart>> : unknown)
      : never;
type RootPropsOf<Root, P> = Omit<Root, 'children'> &
  ChildrenOf<Root> &
  (P extends AnyPart ? Omit<PropsOf<P>, keyof Root> : unknown);

/** The parts of a component as Solid components. */
export type SolidParts<Root, Parts, RootPart> = ('Root' extends keyof Parts
  ? unknown
  : { Root: (props: RootPropsOf<Root, RootPart>) => Drawing }) & {
  [Name in keyof Parts]: (props: PropsOf<Parts[Name]>) => Drawing;
};

// With a default, or Solid would throw a message that does not name the part.
export const DirectionContext = createContext<(() => Direction) | null>(null);
export const LocaleContext = createContext<(() => string | undefined) | null>(null);

/** One context for each family of components, and for each thing that a part `provides`. */
const contexts = new Map<string, Context<unknown>>();
const contextOf = (key: string): Context<unknown> => {
  if (!contexts.has(key)) contexts.set(key, createContext<unknown>(null));
  return contexts.get(key)!;
};

/** Neither our signals nor those of Solid are followed. */
const quietly = <T>(read: () => T): T => untrack(() => untrackSolid(read, false));

/** What Solid follows, as something that our own effects follow too. */
export function fromSolid<T>(read: () => T): () => T {
  const [follow, changed] = signal({});
  createRenderEffect(read, () => void changed({}), { defer: true });
  return () => {
    follow();
    return untrackSolid(read, false);
  };
}

/** What our signals say, as something that Solid follows. Handlers count as the same. */
export function useLive(read: () => Props): () => Props {
  const now = () => quietly(() => ({ ...read() }));
  if (isServer) return now;
  const [live, setLive] = createSignal(now(), { equals: isSame, ownedWrite: true });
  onCleanup(
    createRoot((stop) => {
      effect(() => {
        // Reads every getter, and so follows them all.
        const next = untrackSolid(() => ({ ...read() }), false);
        setLive(() => next);
      });
      return stop;
    }),
  );
  return live;
}

/** Makes something with a place of its own for its effects, and ends it with the component. */
function useMade<T>(make: () => T): T {
  const [value, stop] = createRoot((stop) => [quietly(make), stop] as const, { prefix: `${createUniqueId()}-` });
  onCleanup(stop);
  return value;
}

/** Read only where they are drawn: each time makes new elements. */
const DRAWN = ['children', 'before'];

/** The props, so that what was made from them once still follows them. */
function useOptions(props: Props): Props {
  const follow = fromSolid(() => {
    for (const key of Object.keys(props)) if (!DRAWN.includes(key)) void props[key];
    return {};
  });
  return new Proxy({} as Props, {
    get(_, key: string) {
      if (DRAWN.includes(key)) return props[key];
      follow();
      return untrackSolid(() => props[key], false);
    },
    has: (_, key) => key in props,
  });
}

const call = (handler: unknown, event: Event) => {
  // Solid also takes a handler with what to give it first: `[pick, 'tea']`.
  if (Array.isArray(handler)) (handler[0] as (data: unknown, event: Event) => void)(handler[1], event);
  else (handler as ((event: Event) => void) | undefined)?.(event);
};

/** Our props over the user's, with the handlers of both. */
function over(read: () => Props, user: Props, { yields, last }: Partial<AnyPart>, own?: string): () => Props {
  // The same function each time. The user's handler first; it can stop ours with `preventDefault()`.
  const handlers: Record<string, (event: Event) => void> = {};
  const both = (name: string) =>
    (handlers[name] ??= (event) => {
      quietly(() => call(user[name], event));
      if (!event.defaultPrevented) (quietly(read)[name] as (event: Event) => void)(event);
    });
  return createMemo(() => {
    const all = { ...user };
    for (const [name, value] of Object.entries(read())) {
      if (name === 'ref' || name === own) continue;
      if (name.startsWith('on')) all[name] = both(name);
      else if (name === 'style') {
        const yours = styleText(user.style);
        all.style = last ? `${yours};${value}` : `${value}${yours}`;
      } else if (!yields?.includes(name) || user[name] === undefined) all[name] = value;
    }
    return all;
  });
}

/**
 * What a field shows is ours to set, and only when it is another thing: Solid would set it with each change of the
 * props, and that moves the cursor. Gives its name, for a field of ours.
 */
function useField(tag: string, read: () => Props, element: () => HTMLElement | undefined): string | undefined {
  if (isServer || tag !== 'input') return undefined;
  const first = quietly(read);
  const name = ['checked', 'value'].find((each) => each in first);
  if (name) {
    const shown = createMemo(() => read()[name]);
    createEffect(shown, (value) => {
      const el = element() as unknown as Props | undefined;
      if (el && el[name] !== value) el[name] = value ?? '';
    });
  }
  return name;
}

const told = /* @__PURE__ */ createTold(onFlush);
/** Tells `ref` of the element once it is on the page with what is in it, and before it goes. */
function tellOf(tell: Ref, element: () => HTMLElement | undefined): void {
  if (tell) onSettled(() => told(tell, element()));
}

const None: Props = {};

/** One of ours: made once, and its body reads nothing that Solid should follow. */
const component = <P extends object>(draw: (props: P) => unknown) => draw as unknown as Component<P>;

/** An element inside or beside a part. */
const Within = component<{ node: Node }>(({ node }) => {
  const on = useLive(() => ({ isOn: node.when?.() ?? true }));
  const read = useLive(() => (node.props ?? None) as Props);
  const isOn = createMemo(() => !!on().isOn);
  return createMemo(() => {
    if (!isOn()) return null;
    if (!node.tag) return innerOf(node.inside);
    let el: HTMLElement | undefined;
    const field = useField(node.tag, read, () => el);
    const made = createComponent(
      dynamic(() => node.tag, { static: true }) as Component<Props>,
      merge(over(read, None, node, field), {
        ref: (now: HTMLElement) => {
          el = now;
        },
        get children() {
          return innerOf(node.inside);
        },
      }) as Props,
    );
    tellOf((node.props as Props | undefined)?.ref as Ref, () => el);
    return made;
  });
});

const Text = component<{ read: () => string | undefined }>(({ read }) => {
  const live = useLive(() => ({ text: read() }));
  return createMemo(() => live().text);
});

const List = component<{ list: Each }>(({ list }) => {
  // Kept, as it is a new list each time it is read.
  const items = useMade(() => memo(() => [...list.each()]));
  const live = useLive(() => ({ items: items() }));
  return createComponent(For as Component<Props>, {
    get each() {
      return live().items as unknown[];
    },
    children: (item: unknown, at: () => number) => {
      const place = fromSolid(at);
      return innerOf([useMade(() => list.draw(item, place))]) as unknown as Drawing;
    },
  });
});

const innerOf = (all: readonly Inner[] = []): unknown[] =>
  all.map((what) => {
    if (typeof what === 'string') return what;
    if (typeof what === 'function') return createComponent(Text, { read: what });
    if ('content' in what) return createMemo(() => what.content());
    if ('each' in what) return createComponent(List, { list: what });
    return createComponent(Within, { node: what });
  });

/** What is around a component, for `create` and for each part. */
const useAround = (near: string | undefined): Around => {
  const direction = useContext(DirectionContext) ?? (() => 'ltr' as const);
  const locale = useContext(LocaleContext) ?? (() => undefined);
  return { direction, locale, near: near === undefined ? undefined : (useContext(contextOf(near)) ?? undefined) };
};

const Box = /* @__PURE__ */ dynamic(() => 'div' as const, { static: true }) as Component<Props>;

/** Puts a part on the page. */
function drawPiece(part: AnyPart, api: unknown, user: Props, view: Props, around: Around, family: string): unknown {
  const { drawn, presence, setDrawn } = useMade(() => {
    const drawn = part.draw(api, view, around);
    const { when, leaves } = drawn;
    const [isDrawn, setDrawn] = signal(!!when && untrack(when));
    // It looks for an exit animation, and so must hear of the end after Solid has drawn it.
    const presence = when && leaves ? createPresence(isDrawn) : undefined;
    return { drawn, presence, setDrawn };
  });
  const read = useLive(() => (drawn.props ?? None) as Props);
  const state = useLive(() => ({
    isOn: drawn.when?.() ?? true,
    isShown: presence ? presence.mounted() : (drawn.when?.() ?? true),
  }));
  createEffect(
    () => !!state().isOn,
    (isOn) => void setDrawn(isOn),
  );
  const isHere = createMemo(() => !!(state().isShown || (presence && state().isOn)));
  // A list of what is inside, in place of the children.
  const inside = () => (drawn.inside ? innerOf(drawn.inside) : user.children);

  const element = () => {
    const rest = omit(user, ...(part.own ?? []), 'children', 'as', 'render', 'ref');
    let element: HTMLElement | undefined;
    const merged = over(
      read,
      rest,
      part,
      useField(part.tag, read, () => element),
    );
    const all = merge(merged, {
      ref: (el: HTMLElement) => {
        element = el;
        for (const each of [quietly(() => user.ref)].flat()) (each as ((el: HTMLElement) => void) | undefined)?.(el);
      },
      get type() {
        const as = user.as ?? part.tag;
        return merged().type ?? (as === 'button' ? 'button' : undefined);
      },
      get children() {
        return inside();
      },
    }) as Props;
    const render = quietly(() => user.render) as ((props: Props) => unknown) | undefined;
    const tag = () =>
      dynamic(() => (user.as ?? part.tag) as string, {
        static: !('as' in user) || isStatic(user, 'as'),
      }) as Component<Props>;
    const own = (drawn.props as Props | undefined)?.ref as Ref;
    const made = render ? render(all) : createComponent(tag(), all);
    // After the parts inside it.
    tellOf(
      (el) => {
        presence?.ref(el);
        own?.(el);
      },
      () => element,
    );
    return made;
  };
  const draw = () => {
    const main = createMemo(() => {
      if (!isHere()) return null;
      if (!part.tag) return inside();
      if (!part.portal) return element();
      return createComponent(Portal, {
        // In a box of its own, which can be moved in front of the others.
        get children() {
          let box: Element | undefined;
          // It may have been moved in front of the others, where Solid does not find it.
          onCleanup(() => box?.remove());
          return createComponent(Box, {
            'data-bs-portal': '',
            ref: (el: Element) => {
              box = el;
            },
            get children() {
              return element();
            },
          });
        },
      });
    });
    return drawn.after ? [main, ...innerOf(drawn.after)] : main;
  };
  if (drawn.provide === undefined) return draw();
  return createComponent(contextOf(part.provides ?? family), {
    value: drawn.provide,
    get children() {
      return draw() as Drawing;
    },
  });
}

/** Makes the parts of a component from its description. */
export function solidParts<Root extends object, Parts extends Record<string, AnyPiece>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): SolidParts<Root, Parts, RootPart> {
  const { name, live, create, near, family = name } = description;
  const root = description.root as AnyPart | undefined;
  const Api = contextOf(family);

  const made: Record<string, (props: Props) => unknown> = {
    Root(props) {
      const view = useOptions(props);
      const around = useAround(near);
      const api = useMade(() => create(optionsOf(live, view, around)) as unknown);
      return createComponent(Api, {
        value: api,
        get children() {
          return (root ? drawPiece(root, api, props, view, around, family) : props.children) as Drawing;
        },
      });
    },
  };
  for (const [key, piece] of Object.entries(description.parts)) {
    const use = () => {
      const api = useContext(Api) ?? undefined;
      belongs(name, piece, api);
      return api;
    };
    if ('of' in piece) {
      const { Root } = solidParts(piece.of as Description<object, Record<never, AnyPiece>>);
      made[key] = (props) => {
        const api = use();
        const view = useOptions(props);
        const given = useMade(() => piece.give(api, view) as Props);
        return createComponent(
          Root as Component<Props>,
          merge(
            props,
            useLive(() => given),
          ) as Props,
        );
      };
    } else {
      const drawOne = (props: Props) => drawPiece(piece, use(), props, useOptions(props), useAround(near), family);
      made[key] = !isItem(piece)
        ? drawOne
        : (props) =>
            createMemo(() => {
              void props.value;
              return untrackSolid(() => drawOne(props));
            });
    }
  }
  return made as unknown as SolidParts<Root, Parts, RootPart>;
}

/** A component of one part. */
export const solidPart = <Root extends object, RootPart>(
  description: Description<Root, Record<never, AnyPiece>, RootPart>,
): SolidParts<Root, unknown, RootPart>['Root'] => solidParts(description).Root as never;
