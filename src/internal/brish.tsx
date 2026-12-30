import {
  type Context,
  createContext,
  onCleanup,
  onMount,
  type Renderable,
  Show,
  splitProps,
  useContext,
} from '@brishstack/js';
import type { JSX } from '@brishstack/js/jsx-runtime';
import { Portal } from '@brishstack/web';
import { type AnyPart, type Description, type Drawn, optionsOf, outside, type OwnOf, type Part } from './describe.js';
import { DirectionContext } from './direction-context.js';
import { composeHandlers, mergeRefs } from './events.js';
import { FormValue } from './form-input.js';
import { type PartProps, Polymorphic } from './polymorphic.js';
import { createPresence } from './presence.js';

type Props = Record<string, unknown>;
type Handler = ((event: Event) => void) | undefined;

type PropsOf<P> =
  P extends Part<infer _A, infer Tag, infer _O>
    ? PartProps<Tag & keyof JSX.IntrinsicElements> &
        Omit<OwnOf<P>, 'children' | `aria-${string}` | (Tag extends 'button' ? 'disabled' : never)>
    : never;
/** The parts of a component as BrishStack components. */
export type BrishParts<Root, Parts, RootPart> = {
  Root: (
    props: Root & { children?: Renderable } & (RootPart extends AnyPart
        ? Omit<PropsOf<RootPart>, keyof Root>
        : unknown),
  ) => Renderable;
} & { [Name in keyof Parts]: (props: PropsOf<Parts[Name]>) => Renderable };

/** Puts one part on the page: the user's props, ours over them, and the handlers of both, the user's first. */
function Element(props: { part: AnyPart; drawn: Drawn; user: Props; seen?: ((el?: Element) => void) | undefined }) {
  const { part, drawn, user } = props;
  const base = drawn.props as Props;
  const ours: Props = {};
  const handlers = Object.keys(base).filter((key) => key.startsWith('on'));
  for (const key of Object.keys(base)) {
    if (key === 'ref') continue;
    const get = handlers.includes(key)
      ? () => composeHandlers((event: Event) => (user[key] as Handler)?.(event), base[key] as (event: Event) => void)
      : part.yields?.includes(key)
        ? () => user[key] ?? base[key]
        : () => base[key];
    const isLive = Object.getOwnPropertyDescriptor(base, key)?.get || part.yields?.includes(key);
    // A field shows its property; the attribute is only where it starts.
    const name = part.tag === 'input' && (key === 'value' || key === 'checked') ? `prop:${key}` : key;
    Object.defineProperty(ours, name, isLive ? { get, enumerable: true } : { value: get(), enumerable: true });
  }
  const [, rest] = splitProps(user, [...(part.own ?? []), ...handlers, 'ref']);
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
  const { text } = drawn;
  return text ? (
    <Polymorphic tag={part.tag} {...own} {...rest} {...ours} ref={refs}>
      {text()}
    </Polymorphic>
  ) : (
    <Polymorphic tag={part.tag} {...own} {...rest} {...ours} ref={refs} />
  );
}

/** Makes the parts of a component from its description. */
export function brishParts<Root extends object, Parts extends Record<string, AnyPart>, RootPart>(
  description: Description<Root, Parts, RootPart>,
  // biome-ignore lint/suspicious/noExplicitAny: what `create` returns.
  Api: Context<any> = createContext<any>(undefined),
): BrishParts<Root, Parts, RootPart> {
  const draw = (part: AnyPart, api: unknown, user: Props): Renderable => {
    const drawn = part.draw(api, user);
    const { when } = drawn;
    const presence = when && drawn.leaves ? createPresence(when) : undefined;
    const shown = presence?.mounted ?? when;
    const element = () => <Element part={part} drawn={drawn} user={user} seen={presence?.ref} />;
    const placed = () => (part.portal ? <Portal>{element()}</Portal> : element());
    return shown ? <Show when={shown()}>{placed()}</Show> : placed();
  };

  const { name, live, form } = description;
  const root = description.root as AnyPart | undefined;
  const made: Record<string, (props: Props) => Renderable> = {
    Root(props) {
      const api = description.create(optionsOf(live, props, useContext(DirectionContext)));
      const field = form?.(api, props as Root);
      return (
        <Api.Provider value={api}>
          {root ? draw(root, api, props) : (props.children as Renderable)}
          {field && props.name !== undefined && (
            <FormValue
              name={props.name as string}
              value={field.value}
              required={field.required}
              disabled={field.disabled}
            />
          )}
        </Api.Provider>
      );
    },
  };
  for (const [key, part] of Object.entries(description.parts))
    made[key] = (props) => {
      const api = useContext(Api);
      if (!api) throw outside(name);
      return draw(part, api, props);
    };
  return made as unknown as BrishParts<Root, Parts, RootPart>;
}
