import { createRoot, effect, memo, signal, untrack } from '@brishstack/signals';
import {
  type ComponentPropsWithRef,
  type ComponentType,
  type Context,
  createContext,
  createElement,
  Fragment,
  type JSX,
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useContext,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import {
  type AnyPart,
  belongs,
  type AnyPiece,
  type Around,
  type Description,
  type Each,
  type Inner,
  type Nested,
  type Node,
  optionsOf,
  type OwnOf,
  type Part,
} from '../internal/describe.js';
import type { Direction } from '../internal/direction.js';
import { mergeRefs } from '../internal/events.js';
import { createPresence } from '../internal/presence.js';

type Props = Record<string, unknown>;

/** What every part accepts besides its element's own props: the tag to render, or a function that renders. */
export interface PartExtras {
  /** A tag name or a component to render instead of the part's default element. */
  as?: string | ComponentType<never> | undefined;
  /** Renders the element yourself: it receives the part's props, and spreads them where they belong. */
  render?: ((props: Props) => ReactNode) | undefined;
}
type ChildrenOf<Own> = Own extends { children: (...given: infer Given) => unknown }
  ? { children: (...given: Given) => ReactNode }
  : { children?: ReactNode };
/** `before` is the one option, besides the children, that is something to show. */
type Before<Own> = 'before' extends keyof Own ? { before?: ReactNode } : unknown;
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<OwnOf<P>, 'children' | 'before'> &
        Before<OwnOf<P>> &
        ChildrenOf<OwnOf<P>> &
        (Tag extends ''
          ? unknown
          : Omit<
              ComponentPropsWithRef<Tag & keyof JSX.IntrinsicElements>,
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

/** The parts of a component as React components. */
export type ReactParts<Root, Parts, RootPart> = ('Root' extends keyof Parts
  ? unknown
  : { Root: (props: RootPropsOf<Root, RootPart>) => ReactNode }) & {
  [Name in keyof Parts]: (props: PropsOf<Parts[Name]>) => ReactNode;
};

export const DirectionContext = createContext<Direction | undefined>(undefined);
export const LocaleContext = createContext<string | undefined>(undefined);

/** One context for each family of components, and for each thing that a part `provides`. */
const contexts = new Map<string, Context<unknown>>();
const contextOf = (key: string): Context<unknown> => {
  if (!contexts.has(key)) contexts.set(key, createContext<unknown>(undefined));
  return contexts.get(key)!;
};
const NOTHING = createContext<unknown>(undefined);

/** Names that React writes another way. The rest are the same. */
const NAMES: Record<string, string> = {
  autocomplete: 'autoComplete',
  for: 'htmlFor',
  inputmode: 'inputMode',
  maxlength: 'maxLength',
  onFocusIn: 'onFocus',
  onFocusOut: 'onBlur',
  readonly: 'readOnly',
  spellcheck: 'spellCheck',
  tabindex: 'tabIndex',
};

/** Declarations as React wants them. */
const styleOf = (text: string): Record<string, string> =>
  Object.fromEntries(
    text
      .split(';')
      .filter(Boolean)
      .map((each) => {
        const at = each.indexOf(':');
        const name = each.slice(0, at);
        const key = name.startsWith('--') ? name : name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
        return [key, each.slice(at + 1)];
      }),
  );

const never = () => () => {};
/** False on a server and while its page is taken over. */
const useInBrowser = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

const isSame = (a: Props, b: Props) => {
  const keys = Object.keys(b);
  return (
    keys.length === Object.keys(a).length &&
    keys.every((key) => key === 'children' || typeof b[key] === 'function' || Object.is(a[key], b[key]))
  );
};

/** Draws the component again when something in `of` that `read` looks at changes. Handlers count as the same. */
function useLive(read: () => Props, of: unknown): Props {
  const kept = useRef<Props>(undefined);
  const latest = useRef(read);
  latest.current = read;
  const last = useRef(of);
  if (last.current !== of) {
    last.current = of;
    kept.current = undefined;
  }
  const now = () => {
    const next = untrack(() => ({ ...latest.current() }));
    if (!kept.current || !isSame(kept.current, next)) kept.current = next;
    return kept.current;
  };
  const listen = useCallback(
    (changed: () => void) =>
      createRoot((stop) => {
        effect(() => {
          // Reads every getter, and so follows them all.
          void { ...latest.current() };
          untrack(changed);
        });
        return stop;
      }),
    [of],
  );
  return useSyncExternalStore(listen, now, now);
}

/** Makes something once for the same `by`, with a place of its own for its effects, and ends it with the component. */
function useMade<T>(make: () => T, ...by: unknown[]): T {
  const prefix = `${useId()}-`;
  const [, again] = useReducer((n: number) => n + 1, 0);
  const [box] = useState(() => ({
    made: undefined as { value: T; stop: () => void; by: unknown[] } | undefined,
    uses: 0,
  }));
  if (!box.made || box.made.by.some((each, at) => !Object.is(each, by[at]))) {
    const old = box.made;
    box.made = createRoot((stop) => ({ value: untrack(make), stop, by }), { prefix });
    old?.stop();
  }
  useEffect(() => {
    box.uses++;
    // It was hidden for a time, and is shown again.
    if (!box.made) again();
    return () => {
      box.uses--;
      // Strict mode takes a component away and puts it back at once.
      queueMicrotask(() => {
        if (box.uses) return;
        box.made?.stop();
        box.made = undefined;
      });
    };
  }, []);
  return box.made.value;
}

/** The props as signals, so that what was made from them once still follows them. */
function useSignalled(props: Props): Props {
  const [box] = useState(() => {
    const [follow, changed] = signal({});
    const box: { latest: Props; changed: (to: object) => void; view: Props } = {
      latest: props,
      changed,
      view: new Proxy({} as Props, {
        get(_, key: string) {
          follow();
          return box.latest[key];
        },
        has: (_, key) => key in box.latest,
      }),
    };
    return box;
  });
  // Now, for the parts drawn together with this: with the text of a moment ago, React would move the cursor of a field.
  box.latest = props;
  // And after, for those that are not drawn again by themselves.
  useLayoutEffect(() => {
    box.changed({});
  }, [box, props]);
  return box.view;
}

/** React's event, with what only the browser's own has (`isComposing`). */
const asNative = (event: SyntheticEvent): Event =>
  new Proxy(event, {
    get(target, key) {
      const from = key in target ? target : target.nativeEvent;
      const value = Reflect.get(from, key) as unknown;
      return typeof value === 'function' ? value.bind(from) : value;
    },
  }) as unknown as Event;

/** The user's handler first; it can stop ours with `preventDefault()`. */
const both = (user: unknown, ours: (event: Event) => void) => (event: SyntheticEvent) => {
  (user as ((event: SyntheticEvent) => void) | undefined)?.(event);
  if (!event.defaultPrevented) ours(asNative(event));
};

/** A place at the end of the page. It is there before what is in it gets its `ref`. */
function Portal({ children }: { children: ReactNode }): ReactNode {
  const [place] = useState(() => {
    const el = document.createElement('div');
    el.setAttribute('data-bs-portal', '');
    return el;
  });
  useInsertionEffect(() => {
    document.body.append(place);
    return () => place.remove();
  }, [place]);
  return createPortal(children, place);
}

/** Our props over the user's, with the handlers of both. */
function merge(base: Props, user: Props, { tag, yields, last }: Partial<AnyPart>): Props {
  const all = { ...user };
  for (const [name, value] of Object.entries(base)) {
    if (name === 'ref' || name === 'onChange') continue;
    const key = NAMES[name] ?? name;
    if (name.startsWith('on')) all[key] = both(user[key], value as (event: Event) => void);
    else if (name === 'style') {
      const ours = styleOf(value as string);
      const yours = user.style as object | undefined;
      all.style = last ? { ...yours, ...ours } : { ...ours, ...yours };
    } else if (!yields?.includes(name) || user[key] === undefined) all[key] = value;
  }
  // React wants a handler for a field that shows a value. The browser's own event is ours, see `refOf`.
  if (tag === 'input' && ('value' in base || 'checked' in base)) all.onChange ??= () => {};
  return all;
}

/** A `ref` for React from ours. It also listens for `change`, as React's `onChange` is for each letter. */
function refOf(props: Props, presence?: { ref: (el: Element | undefined) => void }) {
  const own = props.ref as ((el: HTMLElement | undefined) => void) | undefined;
  let last: HTMLElement | null = null;
  return (el: HTMLElement | null) => {
    if (props.onChange) {
      last?.removeEventListener('change', props.onChange as () => void);
      el?.addEventListener('change', props.onChange as () => void);
      last = el;
    }
    presence?.ref(el ?? undefined);
    own?.(el ?? undefined);
  };
}

const None: Props = {};

/** An element inside or beside a part. */
function Within({ node }: { node: Node }): ReactNode {
  const base = useLive(() => (node.props ?? None) as Props, node);
  const { isOn } = useLive(() => ({ isOn: node.when?.() ?? true }), node);
  const ref = useMade(() => refOf((node.props ?? None) as Props), node);
  if (!isOn) return null;
  if (!node.tag) return innerOf(node.inside);
  return createElement(node.tag, { ...merge(base, None, node), ref }, ...innerOf(node.inside));
}

function Text({ read }: { read: () => string | undefined }): ReactNode {
  return useLive(() => ({ text: read() }), read).text as string | undefined;
}

function List({ list }: { list: Each }): ReactNode {
  // Kept, as it is a new list each time it is read.
  const { items, listen } = useMade(() => {
    const items = memo(() => [...list.each()]);
    const listen = (changed: () => void) =>
      createRoot((stop) => {
        effect(() => {
          items();
          untrack(changed);
        });
        return stop;
      });
    return { items, listen };
  }, list);
  const now = () => untrack(items);
  return useSyncExternalStore(listen, now, now).map((item: unknown, at) =>
    createElement(Item, { key: list.key?.(item, at) ?? at, list, item, at }),
  );
}

function Item({ list, item, at }: { list: Each; item: unknown; at: number }): ReactNode {
  const [place, setPlace] = useState(() => signal(at))[0];
  const what = useMade(() => list.draw(item, place), list, item);
  useLayoutEffect(() => {
    setPlace(at);
  }, [at, setPlace]);
  return innerOf([what]);
}

const innerOf = (all: readonly Inner[] = []): ReactNode[] =>
  all.map((what, key) => {
    if (typeof what === 'string') return what;
    if (typeof what === 'function') return createElement(Text, { key, read: what });
    if ('content' in what) return createElement(Fragment, { key }, what.content() as ReactNode);
    if ('each' in what) return createElement(List, { key, list: what });
    return createElement(Within, { key, node: what });
  });

/** What is around a component, for `create` and for each part. */
function useAround(near: string | undefined): Around {
  const [around] = useState(() => {
    const [follow, changed] = signal({});
    const latest = { dir: undefined as Direction | undefined, lang: undefined as string | undefined };
    const now = () => {
      follow();
      return latest;
    };
    const about: Around = {
      direction: () => now().dir ?? 'ltr',
      locale: () => now().lang,
      near: undefined,
    };
    return { latest, changed, about };
  });
  const dir = useContext(DirectionContext);
  const lang = useContext(LocaleContext);
  around.about.near = useContext(near === undefined ? NOTHING : contextOf(near));
  Object.assign(around.latest, { dir, lang });
  useLayoutEffect(() => {
    around.changed({});
  }, [around, dir, lang]);
  return around.about;
}

function Piece(props: { part: AnyPart; api: unknown; user: Props; around: Around; family: string }): ReactNode {
  const { part, api, user, around } = props;
  const view = useSignalled(user);
  const inBrowser = useInBrowser();
  // React may use an element again for another item.
  const item = part.own?.includes('value') && !part.own.includes('defaultValue') ? user.value : undefined;
  const made = useMade(
    () => {
      const drawn = part.draw(api, view, around);
      const { when, leaves } = drawn;
      const [isDrawn, setDrawn] = signal(!!when && untrack(when));
      // It looks for an exit animation, and so must hear of the end after React has drawn it.
      const presence = when && leaves ? createPresence(isDrawn) : undefined;
      return { drawn, presence, setDrawn, ref: refOf((drawn.props ?? None) as Props, presence) };
    },
    api,
    item,
  );
  const { drawn, presence, setDrawn, ref } = made;
  const base = useLive(() => (drawn.props ?? None) as Props, made);
  const { isOn, isShown } = useLive(
    () => ({
      isOn: drawn.when?.() ?? true,
      isShown: presence ? presence.mounted() : (drawn.when?.() ?? true),
    }),
    made,
  );
  useLayoutEffect(() => {
    setDrawn(!!isOn);
  }, [isOn, setDrawn]);
  const userRef = useRef(user.ref);
  userRef.current = user.ref;
  // The same function each time: React calls a new one again.
  const refs = useCallback(
    (el: HTMLElement | null) => mergeRefs<HTMLElement | null>(userRef.current as never, ref)(el),
    [ref],
  );
  const draw = (): ReactNode => {
    if (!(isShown || (presence && isOn)) || (part.portal && !inBrowser)) return null;
    const { as, render, ...rest } = user;
    // A list of what is inside, in place of the children.
    const inside = drawn.inside && innerOf(drawn.inside);
    if (!part.tag) return inside ?? (rest.children as ReactNode);
    for (const name of part.own ?? []) delete rest[name];
    if (part.tag === 'button' && (as === undefined || as === 'button')) rest.type ??= 'button';
    const all = merge(base, rest, part);
    if (inside) all.children = createElement(Fragment, null, ...inside);
    all.ref = refs;
    const element = render
      ? (render as (props: Props) => ReactNode)(all)
      : createElement((as ?? part.tag) as string, all);
    return part.portal ? createElement(Portal, null, element) : element;
  };
  const all = drawn.after ? createElement(Fragment, null, draw(), ...innerOf(drawn.after)) : draw();
  if (drawn.provide === undefined) return all;
  return createElement(contextOf(part.provides ?? props.family).Provider, { value: drawn.provide }, all);
}

/** Makes the parts of a component from its description. */
export function reactParts<Root extends object, Parts extends Record<string, AnyPiece>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): ReactParts<Root, Parts, RootPart> {
  const { name, live, create, near, family = name } = description;
  const root = description.root as AnyPart | undefined;
  const Api = contextOf(family);

  const made: Record<string, (props: Props) => ReactNode> = {
    Root(props) {
      const view = useSignalled(props);
      const around = useAround(near);
      const api = useMade(() => create(optionsOf(live, view, around)) as unknown, around.near);
      return createElement(
        Api.Provider,
        { value: api },
        root ? createElement(Piece, { part: root, api, user: props, around, family }) : (props.children as ReactNode),
      );
    },
  };
  for (const [key, piece] of Object.entries(description.parts)) {
    if ('of' in piece) {
      const { Root } = reactParts(piece.of as Description<object, Record<never, AnyPiece>>);
      made[key] = (props) => {
        const api = useContext(Api);
        belongs(name, piece, api);
        const view = useSignalled(props);
        const given = useMade(() => piece.give(api, view), api);
        return createElement(Root, { ...props, ...useLive(() => given as Props, given) });
      };
    } else
      made[key] = (props) => {
        const api = useContext(Api);
        belongs(name, piece, api);
        return createElement(Piece, { part: piece, api, user: props, around: useAround(near), family });
      };
  }
  for (const [key, component] of Object.entries(made)) Object.assign(component, { displayName: `${name}.${key}` });
  return made as unknown as ReactParts<Root, Parts, RootPart>;
}

/** A component of one part. */
export const reactPart = <Root extends object, RootPart>(
  description: Description<Root, Record<never, AnyPiece>, RootPart>,
): ReactParts<Root, unknown, RootPart>['Root'] => reactParts(description).Root as never;
