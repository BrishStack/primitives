import {
  createContext,
  effect,
  onCleanup,
  type Renderable,
  Show,
  signal,
  splitProps,
  useContext,
} from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { registerLayer } from '../internal/layers.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createNavigationMenu, type NavigationMenuApi } from './create-navigation-menu.js';

const NavContext = createContext<NavigationMenuApi | undefined>(undefined);
const ItemContext = createContext<
  | {
      value: string;
      ids: Record<'trigger' | 'content', string>;
      trigger: () => HTMLElement | undefined;
      setTrigger: (el: HTMLElement) => void;
    }
  | undefined
>(undefined);

function useItem() {
  const nav = useContext(NavContext);
  const item = useContext(ItemContext);
  if (!nav || !item) throw new Error('@brishstack/primitives: this NavigationMenu part must be inside an Item.');
  return { nav, item };
}

function Root(
  props: PartProps<'nav'> & {
    value?: string | undefined;
    defaultValue?: string | undefined;
    onValueChange?: ((value: string) => void) | undefined;
  },
): Renderable {
  const [own, rest] = splitProps(props, ['value', 'defaultValue', 'onValueChange']);
  const nav = createNavigationMenu({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
  });
  return (
    <NavContext.Provider value={nav}>
      <Polymorphic tag="nav" {...rest} />
    </NavContext.Provider>
  );
}

function List(props: PartProps<'ul'>): Renderable {
  return <Polymorphic tag="ul" {...props} />;
}

function Item(props: PartProps<'li'> & { value?: string | undefined }): Renderable {
  const [own, rest] = splitProps(props, ['value']);
  const ids = createIds('trigger', 'content');
  const [trigger, setTrigger] = signal<HTMLElement | undefined>(undefined);
  return (
    <ItemContext.Provider value={{ value: own.value ?? ids.content, ids, trigger, setTrigger }}>
      <Polymorphic tag="li" {...rest} />
    </ItemContext.Provider>
  );
}

/** A button that shows a panel of links. */
function Trigger(props: PartProps<'button'>): Renderable {
  const { nav, item } = useItem();
  const [own, rest] = splitProps(props, ['ref', 'onClick', 'onPointerEnter', 'onPointerLeave']);
  const open = () => nav.open() === item.value;
  return (
    <Polymorphic
      tag="button"
      type="button"
      {...rest}
      id={item.ids.trigger}
      aria-expanded={open() ? 'true' : 'false'}
      aria-controls={open() ? item.ids.content : undefined}
      data-state={open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, item.setTrigger)}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => {
        if (!nav.claim(item.value)) nav.setOpen(open() ? undefined : item.value);
      })}
      onPointerEnter={composeHandlers(
        own.onPointerEnter as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.pointerType === 'mouse') nav.later(item.value, 200);
        },
      )}
      onPointerLeave={composeHandlers(
        own.onPointerLeave as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.pointerType === 'mouse') nav.later(undefined, 300);
        },
      )}
    />
  );
}

function Panel(props: PartProps<'div'>): Renderable {
  const { nav, item } = useItem();
  const [own, rest] = splitProps(props, ['ref', 'onPointerEnter', 'onPointerLeave']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    const node = element();
    if (!node) return;
    onCleanup(
      registerLayer({
        node: () => node,
        trigger: item.trigger,
        dismissOnFocusOutside: true,
        onEscape: (event) => {
          event.preventDefault();
          nav.setOpen(undefined);
          item.trigger()?.focus();
        },
        onOutsidePress: () => nav.setOpen(undefined),
      }),
    );
  });
  return (
    <Polymorphic
      tag="div"
      {...rest}
      id={item.ids.content}
      aria-labelledby={item.ids.trigger}
      ref={mergeRefs<HTMLElement>(own.ref as never, setElement)}
      onPointerEnter={composeHandlers(own.onPointerEnter as ((event: PointerEvent) => void) | undefined, () =>
        nav.later(item.value, 0),
      )}
      onPointerLeave={composeHandlers(
        own.onPointerLeave as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.pointerType === 'mouse') nav.later(undefined, 300);
        },
      )}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const { nav, item } = useItem();
  return (
    <Show when={nav.open() === item.value}>
      <Panel {...props} />
    </Show>
  );
}

function Link(props: PartProps<'a'> & { active?: boolean | undefined }): Renderable {
  const [own, rest] = splitProps(props, ['active']);
  return <Polymorphic tag="a" aria-current={own.active ? 'page' : undefined} {...rest} />;
}

/** Site navigation with panels of links. It is a list of links and disclosure buttons, not an application menu. */
export const NavigationMenu = { Root, List, Item, Trigger, Content, Link };
