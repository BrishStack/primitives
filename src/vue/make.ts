import { createRoot, effect, memo, signal, untrack } from '@brishstack/signals';
import {
  camelize,
  type Component,
  h,
  type InjectionKey,
  type IntrinsicElementAttributes,
  inject,
  onActivated,
  onBeforeUnmount,
  onBeforeUpdate,
  onDeactivated,
  onMounted,
  onScopeDispose,
  onUpdated,
  provide,
  type SetupContext,
  shallowRef,
  Teleport,
  useId,
  type VNode,
} from 'vue';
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
} from '../internal/describe.js';
import type { Direction } from '../internal/direction.js';
import { createPresence } from '../internal/presence.js';
import { isSame } from '../internal/same.js';

type Props = Record<string, unknown>;
type Drawing = VNode | string | null | undefined | Drawing[];

/** What every part accepts besides its element's own props: the tag to render. */
export interface PartExtras {
  /** A tag name or a component to render instead of the part's default element. */
  as?: string | Component | undefined;
}
/** What the `onOpenChange` of `Root` takes, for `open`. */
type Told<Root, Name extends string> = `on${Capitalize<Name>}Change` extends infer On extends keyof Root
  ? NonNullable<Root[On]> extends (value: infer Value) => void
    ? ((value: Value) => void) | undefined
    : never
  : never;
/** `v-model:open` for each `open` that has an `onOpenChange`. */
type Models<Root> = {
  [K in keyof Root & string as `on${Capitalize<K>}Change` extends keyof Root ? `onUpdate:${K}` : never]?: Told<Root, K>;
} & ModelOf<Root, ['value', 'checked', 'pressed', 'open', 'page', 'index', 'size']>;
/** What `v-model` without a name is: the first of these that the component tells of. */
type ModelOf<Root, Names> = Names extends [infer Name extends string, ...infer Rest]
  ? `on${Capitalize<Name>}Change` extends keyof Root
    ? { modelValue?: Root[Name & keyof Root]; 'onUpdate:modelValue'?: Told<Root, Name> }
    : ModelOf<Root, Rest>
  : unknown;
type Slot = () => unknown;
type SlotsOf<Own> = Own extends { children: (...given: infer Given) => unknown }
  ? { default: (...given: Given) => unknown }
  : { default?: Slot };
export interface VuePart<P, S> {
  new (): { $props: P; $slots: S };
}
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<OwnOf<P>, 'children' | 'before'> &
        (Tag extends keyof IntrinsicElementAttributes
          ? Omit<IntrinsicElementAttributes[Tag], keyof OwnOf<P>> & PartExtras
          : unknown)
    : unknown;
type PartOf<P> =
  P extends Part<infer _A, infer _T, infer _O>
    ? VuePart<PropsOf<P>, SlotsOf<OwnOf<P>> & ('before' extends keyof OwnOf<P> ? { before?: Slot } : unknown)>
    : P extends Nested<infer Left, infer RootPart>
      ? VuePart<
          Omit<Left, 'children'> &
            Models<Left> &
            (RootPart extends AnyPart ? Omit<PropsOf<RootPart>, keyof Left | keyof OwnOf<RootPart>> : unknown),
          SlotsOf<Left>
        >
      : never;
type RootOf<Root, P> = VuePart<
  Omit<Root, 'children'> & Models<Root> & (P extends AnyPart ? Omit<PropsOf<P>, keyof Root> : unknown),
  SlotsOf<Root>
>;

/** The parts of a component as Vue components. */
export type VueParts<Root, Parts, RootPart> = ('Root' extends keyof Parts
  ? unknown
  : { Root: RootOf<Root, RootPart> }) & {
  [Name in keyof Parts]: PartOf<Parts[Name]>;
};

export const DIRECTION: InjectionKey<() => Direction> = Symbol('direction');
export const LOCALE: InjectionKey<() => string | undefined> = Symbol('locale');

/** One key for each family of components, and for each thing that a part `provides`. */
const keys = new Map<string, symbol>();
const keyOf = (name: string): symbol => {
  if (!keys.has(name)) keys.set(name, Symbol(name));
  return keys.get(name)!;
};

const hyphenate = (name: string) => name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
const isServer = typeof document === 'undefined';

/** Makes something with a place of its own for its effects, and ends it with the component. */
function useMade<T>(make: () => T): T {
  const [value, stop] = createRoot((stop) => [untrack(make), stop] as const, { prefix: `${useId()}-` });
  onScopeDispose(stop);
  return value;
}

/** What `read` gives, for a `render`, which runs again when something that `read` looks at changes. */
function useLive(read: () => Props): () => Props {
  // Only told, never read, so that no other effect of Vue follows it by accident.
  const turn = shallowRef({});
  let kept: Props | undefined;
  const now = () => {
    const next = untrack(() => ({ ...read() }));
    if (!kept || !isSame(kept, next)) kept = next;
    return kept;
  };
  if (!isServer)
    onScopeDispose(
      createRoot((stop) => {
        effect(() => {
          // Reads every getter, and so follows them all.
          void { ...read() };
          const before = kept;
          if (before && now() !== before) turn.value = {};
        });
        return stop;
      }),
    );
  return () => {
    void turn.value;
    return now();
  };
}

/** Texts that may be empty. For any other option, `<Dialog.Root default-open>` means `true`. */
const TEXT = /value$|^(?:alt|href|id|label|locale|name|placeholder|src|title)$|^(?:aria|data)-/i;
/** As in `Models`. */
const MODELS = ['value', 'checked', 'pressed', 'open', 'page', 'index', 'size'];
const modelOf = ({ live, root }: { live: readonly string[]; root?: unknown }) => {
  const own = (root as AnyPart | undefined)?.own as readonly string[] | undefined;
  return MODELS.find((name) =>
    own ? own.includes(`on${name[0]!.toUpperCase()}${name.slice(1)}Change`) : live.includes(name),
  );
};

const call = (handler: unknown, ...given: unknown[]) => {
  for (const each of [handler].flat()) (each as ((...given: unknown[]) => void) | undefined)?.(...given);
};

/** The attributes and slots as the options of a component, and as signals, so that what was made from them follows. */
export function useOptions({ attrs, slots }: SetupContext, model?: string): Props {
  const [follow, changed] = signal({});
  let last = { ...attrs };
  onBeforeUpdate(() => {
    const next = { ...attrs };
    const names = Object.keys(next);
    if (names.length === Object.keys(last).length && names.every((name) => Object.is(next[name], last[name]))) return;
    last = next;
    changed({});
  });
  const read = (key: string) => {
    const name = key in attrs ? key : hyphenate(key);
    if (name in attrs) return attrs[name] === '' && !TEXT.test(key) ? true : attrs[name];
    return key === model ? attrs.modelValue : undefined;
  };
  return new Proxy({} as Props, {
    get(_, key: string) {
      if (key === 'children') return slots.default;
      follow();
      if (key === 'before') return slots.before?.() ?? attrs.before;
      const handler = /^on([A-Z]\w*)Change$/.exec(key)?.[1];
      if (!handler)
        return /^on[A-Z]/.test(key) && Array.isArray(attrs[key])
          ? (...given: unknown[]) => call(attrs[key], ...given)
          : read(key);
      const name = handler[0]!.toLowerCase() + handler.slice(1);
      const names = [key, `onUpdate:${name}`, ...(name === model ? ['onUpdate:modelValue'] : [])];
      if (!names.some((each) => attrs[each])) return undefined;
      return (...given: unknown[]) => {
        for (const each of names) call(attrs[each], ...given);
      };
    },
    has: (_, key: string) =>
      (key === 'children' && !!slots.default) ||
      key in attrs ||
      hyphenate(key) in attrs ||
      (key === model && 'modelValue' in attrs),
  });
}

/** Our props over the user's, with the handlers of both. */
function merge(base: Props, user: Props, { yields, last }: Partial<AnyPart>): Props {
  const all = { ...user };
  for (const [name, value] of Object.entries(base)) {
    if (name === 'ref') continue;
    if (name.startsWith('on')) {
      // `onKeydown`, as Vue has it, for our `onKeyDown`.
      const key = `on${name[2]}${name.slice(3).toLowerCase()}`;
      const yours = user[key];
      // The user's handler first; it can stop ours with `preventDefault()`.
      all[key] = (event: Event) => {
        call(yours, event);
        if (!event.defaultPrevented) (value as (event: Event) => void)(event);
      };
    } else if (name === 'style') all.style = last ? [user.style, value] : [value, user.style];
    else if (!yields?.includes(name) || user[name] === undefined) all[name] = value;
  }
  return all;
}

/**
 * Tells `ref` of the element once it is on the page with what is in it, and before it goes. Vue calls its own as soon as
 * an element is made.
 */
function useElement(ref: ((el: HTMLElement | undefined) => void) | undefined) {
  let element: HTMLElement | undefined;
  let told: HTMLElement | undefined;
  const tell = (el: HTMLElement | undefined) => {
    if (el === told) return;
    told = el;
    ref?.(el);
  };
  onMounted(() => tell(element));
  onUpdated(() => tell(element));
  onBeforeUnmount(() => tell(undefined));
  // In a `KeepAlive`, a page that is left stays in memory.
  onDeactivated(() => tell(undefined));
  onActivated(() => tell(element));
  return (el: unknown) => {
    const next = ((el as { $el?: unknown } | null)?.$el ?? el ?? undefined) as HTMLElement | undefined;
    // It goes, or is another one now.
    if (told && next !== told) tell(undefined);
    element = next;
  };
}

const None: Props = {};
/** One name for each thing drawn, so that Vue does not use the element of one for another. */
const names = new WeakMap<object, number>();
let count = 0;
const nameOf = (what: object): number => {
  if (!names.has(what)) names.set(what, ++count);
  return names.get(what)!;
};

/** An element inside or beside a part. */
const Within = part<{ node: Node }>('Within', ({ node }) => {
  const read = useLive(() => (node.props ?? None) as Props);
  const on = useLive(() => ({ isOn: node.when?.() ?? true }));
  const ref = useElement((node.props as Props | undefined)?.ref as never);
  return () => {
    const base = read();
    if (!on().isOn) return null;
    if (!node.tag) return innerOf(node.inside);
    return h(node.tag, { ...merge(base, None, node), ref }, innerOf(node.inside));
  };
});

const Text = part<{ read: () => string | undefined }>('Text', ({ read }) => {
  const live = useLive(() => ({ text: read() }));
  return () => live().text as string | undefined;
});

const List = part<{ list: Each }>('List', ({ list }) => {
  // Kept, as it is a new list each time it is read.
  const items = useMade(() => memo(() => [...list.each()]));
  const live = useLive(() => ({ items: items() }));
  return () =>
    (live().items as unknown[]).map((item, at) =>
      h(Item, { key: list.key?.(item, at) ?? at, list, item, at, turn: {} }),
    );
});

const Item = part<{ list: Each; item: unknown; at: number }>('Item', (props) => {
  const [place, setPlace] = signal(props.at);
  const prefix = `${useId()}-`;
  let made: { item: unknown; what: Inner; stop: () => void } | undefined;
  onScopeDispose(() => made?.stop());
  onUpdated(() => setPlace(props.at));
  return () => {
    const { list, item } = props;
    if (!made || !Object.is(made.item, item)) {
      made?.stop();
      made = createRoot((stop) => ({ item, what: untrack(() => list.draw(item, place)), stop }), { prefix });
    }
    return innerOf([made.what]);
  };
});

/** A component of ours, with its props as they are now. */
function part<P extends object>(name: string, setup: (props: P) => () => Drawing) {
  const component = (_: unknown, { attrs }: SetupContext) => setup(attrs as P);
  return { name, inheritAttrs: false, setup: component } as unknown as Component<P & { turn?: object }>;
}

/** `turn` is new each time: what the user puts inside may have changed. */
const innerOf = (all: readonly Inner[] = []): Drawing[] =>
  all.map((what) => {
    if (typeof what === 'string') return what;
    if (typeof what === 'function') return h(Text, { key: nameOf(what), read: what });
    if ('content' in what) {
      const content = what.content();
      const shown = (typeof content === 'function' ? content() : content) as Drawing;
      return typeof shown === 'number' ? String(shown) : shown;
    }
    if ('each' in what) return h(List, { key: nameOf(what), list: what, turn: {} });
    return h(Within, { key: nameOf(what), node: what, turn: {} });
  });

/** What is around a component, for `create` and for each part. */
const useAround = (near: string | undefined): Around => {
  const direction = inject(DIRECTION, () => 'ltr' as const);
  const locale = inject(LOCALE, () => undefined);
  return { direction, locale, near: near === undefined ? undefined : inject(keyOf(near), undefined) };
};

/** Puts a part on the page. Gives its `render`. */
function usePiece(
  part: AnyPart,
  api: unknown,
  view: Props,
  around: Around,
  { attrs, slots }: SetupContext,
  family: string,
): () => Drawing {
  const { drawn, presence, setDrawn } = useMade(() => {
    const drawn = part.draw(api, view, around);
    const { when, leaves } = drawn;
    const [isDrawn, setDrawn] = signal(!!when && untrack(when));
    // It looks for an exit animation, and so must hear of the end after Vue has drawn it.
    const presence = when && leaves ? createPresence(isDrawn) : undefined;
    return { drawn, presence, setDrawn };
  });
  if (drawn.provide !== undefined) provide(keyOf(part.provides ?? family), drawn.provide);
  const read = useLive(() => (drawn.props ?? None) as Props);
  const state = useLive(() => ({
    isOn: drawn.when?.() ?? true,
    isShown: presence ? presence.mounted() : (drawn.when?.() ?? true),
  }));
  // The page of a server has nothing of what is elsewhere on it.
  const inBrowser = shallowRef(!part.portal);
  const enter = () => {
    inBrowser.value = true;
  };
  onMounted(enter);
  if (part.portal) {
    onActivated(enter);
    // Vue leaves it on the page with a kept page that is left.
    onDeactivated(() => {
      inBrowser.value = false;
    });
  }
  const own = (drawn.props as Props | undefined)?.ref as ((el: HTMLElement | undefined) => void) | undefined;
  const ref = useElement((el) => {
    presence?.ref(el);
    own?.(el);
  });
  const settle = () => setDrawn(!!state().isOn);
  onMounted(settle);
  onUpdated(settle);

  const draw = (base: Props): Drawing => {
    const { isOn, isShown } = state();
    if (!(isShown || (presence && isOn)) || !inBrowser.value) return null;
    // A list of what is inside, in place of the children.
    const inside = () => (drawn.inside ? innerOf(drawn.inside) : (slots.default?.() as Drawing[] | undefined));
    if (!part.tag) return inside();
    const rest: Props = {};
    for (const [name, value] of Object.entries(attrs)) {
      if (name === 'as' || name === 'modelValue' || name.startsWith('onUpdate:')) continue;
      if (!part.own?.includes(camelize(name))) rest[name] = value;
    }
    const as = (attrs.as ?? part.tag) as string | Component;
    if (as === 'button') rest.type ??= 'button';
    const all = { ...merge(base, rest, part), ref };
    const element = typeof as === 'string' ? h(as, all, inside()) : h(as, all, { default: inside });
    // In a box of its own, which can be moved in front of the others.
    return part.portal ? h(Teleport, { to: 'body' }, [h('div', { 'data-bs-portal': '' }, [element])]) : element;
  };
  return () => {
    const main = draw(read());
    return drawn.after ? [main, ...innerOf(drawn.after)] : main;
  };
}

/** Makes the parts of a component from its description. */
export function vueParts<Root extends object, Parts extends Record<string, AnyPiece>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): VueParts<Root, Parts, RootPart> {
  const { name, live, create, near, family = name } = description;
  const root = description.root as AnyPart | undefined;
  const Api = keyOf(family);

  const made: Record<string, Component> = {};
  const add = (key: string, setup: (context: SetupContext) => () => Drawing) => {
    made[key] = {
      name: `${name}.${key}`,
      inheritAttrs: false,
      setup: (_: unknown, context: SetupContext) => setup(context),
    } as Component;
  };
  add('Root', (context) => {
    const view = useOptions(context, modelOf(description));
    const around = useAround(near);
    const api = useMade(() => create(optionsOf(live, view, around)) as unknown);
    provide(Api, api);
    return root
      ? usePiece(root, api, view, around, context, family)
      : () => context.slots.default?.() as Drawing[] | undefined;
  });
  for (const [key, piece] of Object.entries(description.parts)) {
    if ('of' in piece) {
      const { Root } = vueParts(piece.of as Description<object, Record<never, AnyPiece>>);
      add(key, (context) => {
        const api = inject(Api, undefined);
        belongs(name, piece, api);
        const view = useOptions(context);
        const given = useMade(() => piece.give(api, view) as Props);
        const read = useLive(() => given);
        return () => h(Root as Component, { ...context.attrs, ...read() }, context.slots);
      });
      continue;
    }
    const setup = (context: SetupContext) => {
      const api = inject(Api, undefined);
      belongs(name, piece, api);
      return usePiece(piece, api, useOptions(context), useAround(near), context, family);
    };
    // Vue may use a component again for another item.
    if (piece.own?.includes('value') && !piece.own.includes('defaultValue')) {
      const One = { name: `${name}.${key}`, inheritAttrs: false, setup: (_: unknown, all: SetupContext) => setup(all) };
      add(
        key,
        ({ attrs, slots }) =>
          () =>
            h(One as Component, { key: attrs.value as string, ...attrs }, slots),
      );
    } else add(key, setup);
  }
  return made as unknown as VueParts<Root, Parts, RootPart>;
}

/** A component of one part. */
export const vuePart = <Root extends object, RootPart>(
  description: Description<Root, Record<never, AnyPiece>, RootPart>,
): VueParts<Root, unknown, RootPart>['Root'] => vueParts(description).Root as never;
