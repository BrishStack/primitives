import {
  type Context,
  createContext,
  For,
  onCleanup,
  onMount,
  type Renderable,
  Show,
  splitProps,
  useContext,
} from '@brishstack/js';
import type { JSX } from '@brishstack/js/jsx-runtime';
import { Portal } from '@brishstack/web';
import {
  type AnyPart,
  belongs,
  type AnyPiece,
  type Around,
  type Description,
  type Drawn,
  type Inner,
  type Nested,
  optionsOf,
  type OwnOf,
  type Part,
} from '../../../internal/describe.js';
import { DirectionContext } from './direction-context.js';
import { composeHandlers, mergeRefs } from '../../../internal/events.js';
import { LocaleContext } from './locale.js';
import { type PartProps, Polymorphic } from './polymorphic.js';
import { createPresence } from '../../../internal/presence.js';
import { styleText } from '../../../internal/style.js';

type Props = Record<string, unknown>;
type Handler = ((event: Event) => void) | undefined;

type ChildrenOf<Own> = Own extends { children: (...given: infer Given) => unknown }
  ? { children: (...given: Given) => Renderable }
  : { children?: Renderable };
/** `before` is the one option, besides the children, that is something to show. */
type Before<Own> = 'before' extends keyof Own ? { before?: Renderable } : unknown;
type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? Omit<
        OwnOf<P>,
        | 'children'
        | 'before'
        | `aria-${string}`
        | (Tag extends 'button' ? 'disabled' : never)
        | (Tag extends 'input' ? 'disabled' | 'required' : never)
      > &
        Before<OwnOf<P>> &
        (Tag extends ''
          ? ChildrenOf<OwnOf<P>>
          : Omit<
              PartProps<Tag & keyof JSX.IntrinsicElements>,
              'children' | (keyof OwnOf<P> & ('onSelect' | 'onChange'))
            > &
              ChildrenOf<OwnOf<P>>)
    : P extends Nested<infer Left, infer RootPart>
      ? Omit<Left, 'children'> &
          ChildrenOf<Left> &
          (RootPart extends AnyPart ? Omit<PropsOf<RootPart>, keyof Left | keyof OwnOf<RootPart>> : unknown)
      : never;
type RootPropsOf<Root, RootPart> = ChildrenOf<Root> &
  (RootPart extends AnyPart
    ? Omit<Root, 'children' | `aria-${string}`> & Omit<PropsOf<RootPart>, Exclude<keyof Root, `aria-${string}`>>
    : Omit<Root, 'children'>);

/** The parts of a component as BrishStack components. */
export type BrishParts<Root, Parts, RootPart> = ('Root' extends keyof Parts
  ? unknown
  : { Root: (props: RootPropsOf<Root, RootPart>) => Renderable }) & {
  [Name in keyof Parts]: (props: PropsOf<Parts[Name]>) => Renderable;
};

/** One context for each family of components, and for each thing that a part `provides`. */
const contexts = new Map<string, Context<unknown>>();
const contextOf = (key: string): Context<unknown> => {
  if (!contexts.has(key)) contexts.set(key, createContext<unknown>(undefined));
  return contexts.get(key)!;
};

/** Draws what a part has inside or beside it. */
export function inner(what: Inner): Renderable {
  if (typeof what === 'string') return what;
  if (typeof what === 'function') return <>{what()}</>;
  if ('content' in what) return <>{what.content() as Renderable}</>;
  if ('each' in what) return <For each={what.each()}>{(item, at) => inner(what.draw(item, at))}</For>;
  const element = (): Renderable =>
    what.tag ? <Element part={{ tag: what.tag, draw: () => what }} drawn={what} user={{}} /> : what.inside?.map(inner);
  const { when } = what;
  return when ? <Show when={when()}>{element()}</Show> : element();
}

/** Puts one part on the page: the user's props, ours over them, and the handlers of both, the user's first. */
function Element(props: { part: AnyPart; drawn: Drawn; user: Props; seen?: ((el?: Element) => void) | undefined }) {
  const { part, drawn, user } = props;
  const base = (drawn.props ?? {}) as Props;
  const ours: Props = {};
  const handlers = Object.keys(base).filter((key) => key.startsWith('on'));
  for (const key of Object.keys(base)) {
    if (key === 'ref') continue;
    const gives = part.yields?.includes(key);
    const get = handlers.includes(key)
      ? () => composeHandlers((event: Event) => (user[key] as Handler)?.(event), base[key] as (event: Event) => void)
      : key === 'style'
        ? () => (part.last ? `${styleText(user.style)};${base.style}` : `${base.style}${styleText(user.style)}`)
        : gives
          ? () => user[key] ?? base[key]
          : () => base[key];
    const isLive = Object.getOwnPropertyDescriptor(base, key)?.get || gives || key === 'style';
    // A field shows its property; the attribute is only where it starts.
    const isProperty = part.tag === 'input' && (key === 'checked' || (key === 'value' && !('checked' in base)));
    const name = isProperty ? `prop:${key}` : key;
    Object.defineProperty(ours, name, isLive ? { get, enumerable: true } : { value: get(), enumerable: true });
  }
  const { inside } = drawn;
  const [, rest] = splitProps(user, [...(part.own ?? []), ...handlers, 'ref', ...(inside ? ['children'] : [])]);
  const ref = base.ref as ((el: Element | undefined) => void) | undefined;
  let element: Element | undefined;
  if (ref) {
    onMount(() => ref(element));
    onCleanup(() => ref(undefined));
  }
  const own = {
    get type() {
      return part.tag === 'button' && (user.as === undefined || user.as === 'button') ? 'button' : undefined;
    },
  };
  const refs = mergeRefs<Element>(user.ref as never, props.seen, (el) => {
    element = el;
  });
  return inside ? (
    <Polymorphic tag={part.tag} {...own} {...rest} {...ours} ref={refs}>
      {inside.map(inner)}
    </Polymorphic>
  ) : (
    <Polymorphic tag={part.tag} {...own} {...rest} {...ours} ref={refs} />
  );
}

/** Makes the parts of a component from its description. */
export function brishParts<Root extends object, Parts extends Record<string, AnyPiece>, RootPart>(
  description: Description<Root, Parts, RootPart>,
): BrishParts<Root, Parts, RootPart> {
  const { name, near, live, create, family = name } = description;
  const Api = contextOf(family);
  const around = (): Around => {
    const locale = useContext(LocaleContext);
    return {
      direction: useContext(DirectionContext),
      locale: () => locale?.(),
      near: near === undefined ? undefined : useContext(contextOf(near)),
    };
  };
  const draw = (part: AnyPart, api: unknown, user: Props): Renderable => {
    const drawn = part.draw(api, user, around());
    const { when, after, provide } = drawn;
    const presence = when && drawn.leaves ? createPresence(when) : undefined;
    const shown = presence?.mounted ?? when;
    const element = () =>
      part.tag ? (
        <Element part={part} drawn={drawn} user={user} seen={presence?.ref} />
      ) : drawn.inside ? (
        drawn.inside.map(inner)
      ) : (
        (user.children as Renderable)
      );
    const placed = () => (part.portal ? <Portal>{element()}</Portal> : element());
    const all = (): Renderable => {
      const main = shown ? <Show when={shown()}>{placed()}</Show> : placed();
      return after ? [main, after.map(inner)] : main;
    };
    if (provide === undefined) return all();
    const Given = part.provides ? contextOf(part.provides) : Api;
    return <Given.Provider value={provide}>{all()}</Given.Provider>;
  };

  const root = description.root as AnyPart | undefined;
  const made: Record<string, (props: Props) => Renderable> = {
    Root(props) {
      const api = create(optionsOf(live, props, around())) as unknown;
      return <Api.Provider value={api}>{root ? draw(root, api, props) : (props.children as Renderable)}</Api.Provider>;
    },
  };
  for (const [key, piece] of Object.entries(description.parts)) {
    if ('of' in piece) {
      const { Root } = brishParts(piece.of as Description<object, Record<never, AnyPiece>>);
      made[key] = (props) => {
        const api = useContext(Api);
        belongs(name, piece, api);
        const given = piece.give(api, props);
        return <Root {...props} {...given} />;
      };
    } else
      made[key] = (props) => {
        const api = useContext(Api);
        belongs(name, piece, api);
        return draw(piece, api, props);
      };
  }
  return made as unknown as BrishParts<Root, Parts, RootPart>;
}
