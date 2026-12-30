import { createRoot, effect, signal, untrack } from '@brishstack/signals';
import {
  type ComponentPropsWithRef,
  type ComponentType,
  createContext,
  createElement,
  type JSX,
  type ReactElement,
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
  type Description,
  HIDDEN,
  optionsOf,
  outside,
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
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<ComponentPropsWithRef<Tag & keyof JSX.IntrinsicElements>, keyof OwnOf<P> | keyof PartExtras> &
        Omit<OwnOf<P>, 'children'> &
        PartExtras & { children?: ReactNode }
    : never;
type RootPropsOf<Root, P> = Root & { children?: ReactNode } & (P extends AnyPart
    ? Omit<PropsOf<P>, keyof Root>
    : unknown);

/** The parts of a component as React components. */
export type ReactParts<Root, Parts, RootPart> = {
  Root: (props: RootPropsOf<Root, RootPart>) => ReactNode;
} & { [Name in keyof Parts]: (props: PropsOf<Parts[Name]>) => ReactNode };

export const DirectionContext = createContext<Direction | undefined>(undefined);

/** Names that React writes another way. The rest are the same. */
const NAMES: Record<string, string> = { tabindex: 'tabIndex', autocomplete: 'autoComplete' };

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
    const box = {
      latest: props,
      changed,
      view: new Proxy({} as Props, {
        get(_, key: string) {
          follow();
          return box.latest[key];
        },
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

function Drawn({ part, api, user }: { part: AnyPart; api: unknown; user: Props }): ReactNode {
  const view = useSignalled(user);
  const inBrowser = useInBrowser();
  // React may use an element again for another item.
  const item = part.own?.includes('value') ? user.value : undefined;
  const made = useMade(
    () => {
      const drawn = part.draw(api, view);
      const { when, leaves } = drawn;
      const [isDrawn, setDrawn] = signal(!!when && untrack(when));
      // It looks for an exit animation, and so must hear of the end after React has drawn it.
      const presence = when && leaves ? createPresence(isDrawn) : undefined;
      const own = (drawn.props as { ref?: (el: HTMLElement | undefined) => void }).ref;
      const ref = (el: HTMLElement | null) => {
        presence?.ref(el ?? undefined);
        own?.(el ?? undefined);
      };
      return { drawn, presence, setDrawn, ref };
    },
    api,
    item,
  );
  const { drawn, presence, setDrawn, ref } = made;
  const base = useLive(() => drawn.props as Props, made);
  const { isOn, isShown, text } = useLive(
    () => ({
      isOn: drawn.when?.() ?? true,
      isShown: presence ? presence.mounted() : (drawn.when?.() ?? true),
      text: drawn.text?.(),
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
  if (!(isShown || (presence && isOn)) || (part.portal && !inBrowser)) return null;

  const { as, render, ...rest } = user;
  for (const name of part.own ?? []) delete rest[name];
  if (part.tag === 'button' && (as === undefined || as === 'button')) rest.type ??= 'button';
  for (const [name, value] of Object.entries(base)) {
    if (name === 'ref') continue;
    const key = NAMES[name] ?? name;
    if (name.startsWith('on')) rest[key] = both(user[key], value as (event: Event) => void);
    else if (!part.yields?.includes(name) || user[key] === undefined) rest[key] = value;
  }
  if (drawn.text) rest.children = text;
  rest.ref = refs;
  const element = render
    ? (render as (props: Props) => ReactNode)(rest)
    : createElement((as ?? part.tag) as string, rest);
  return part.portal ? createElement(Portal, null, element) : element;
}

/** Makes the parts of a component from its description. */
export function reactParts<Root extends object, Parts extends Record<string, AnyPart>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): ReactParts<Root, Parts, RootPart> {
  const { name, live, create, form } = description;
  const root = description.root as AnyPart | undefined;
  const Api = createContext<unknown>(undefined);

  function FormValue({ api, user }: { api: unknown; user: Props }): ReactElement {
    const view = useSignalled(user);
    const field = useMade(() => form!(api, view as Root), api);
    const { value, required, disabled } = useLive(() => field as unknown as Props, field) as unknown as typeof field;
    // A hidden input cannot be `required`, so a required one is only unseen.
    return createElement('input', {
      type: required ? 'text' : 'hidden',
      name: user.name as string,
      value,
      required,
      disabled,
      readOnly: !required,
      onChange: required ? () => {} : undefined,
      autoComplete: 'off',
      'aria-hidden': true,
      tabIndex: -1,
      style: UNSEEN,
    });
  }

  const made: Record<string, (props: Props) => ReactNode> = {
    Root(props) {
      const view = useSignalled(props);
      const provided = useContext(DirectionContext);
      const around = useSignalled({ dir: provided });
      const api = useMade(() => create(optionsOf(live, view, () => around.dir ?? 'ltr')) as unknown);
      return createElement(
        Api.Provider,
        { value: api },
        root ? createElement(Drawn, { part: root, api, user: props }) : (props.children as ReactNode),
        form && props.name !== undefined ? createElement(FormValue, { api, user: props }) : null,
      );
    },
  };
  for (const [key, part] of Object.entries(description.parts))
    made[key] = (props) => {
      const api = useContext(Api);
      if (!api) throw outside(name);
      return createElement(Drawn, { part, api, user: props });
    };
  for (const [key, component] of Object.entries(made)) Object.assign(component, { displayName: `${name}.${key}` });
  return made as unknown as ReactParts<Root, Parts, RootPart>;
}

const UNSEEN = Object.fromEntries(
  HIDDEN.split(';')
    .filter(Boolean)
    .map((each) => each.split(':'))
    .map(([name, value]) => [name!.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()), value]),
);
