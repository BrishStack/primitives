import { createContext, onMount, type Renderable, signal, splitProps, untrack, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { COLLECTION, ITEM, onRovingKey } from '../internal/roving.js';
import {
  createMenu,
  MenuCheckboxItem,
  MenuContent,
  MenuContext,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  useMenu,
} from '../menu/parts.js';

interface Bar {
  open: () => string | undefined;
  setOpen: (value: string | undefined) => void;
  focused: () => string | undefined;
  setFocused: (value: string) => void;
  register: (value: string, trigger: () => HTMLElement | undefined) => () => void;
  values: () => string[];
  /** Moves to the menu `step` places from `value`, opening it if one was open. */
  move: (value: string, step: 1 | -1) => void;
}

const BarContext = createContext<Bar | undefined>(undefined);
const ValueContext = createContext<string | undefined>(undefined);

function Root(props: PartProps<'div'>): Renderable {
  const [open, setOpen] = signal<string | undefined>(undefined);
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const [values, setValues] = signal<string[]>([]);
  const triggers = new Map<string, () => HTMLElement | undefined>();
  const menus = new Map<string, ReturnType<typeof createMenu>>();
  const bar: Bar & { menus: typeof menus } = {
    open,
    setOpen,
    focused,
    setFocused,
    values,
    register(value, trigger) {
      triggers.set(value, trigger);
      setValues((all) => [...all, value]);
      return () => setValues((all) => all.filter((v) => v !== value));
    },
    move(value, step) {
      const all = untrack(values);
      const next = all[(all.indexOf(value) + step + all.length) % all.length]!;
      const wasOpen = untrack(open) !== undefined;
      if (wasOpen) menus.get(next)?.setOpen(true, 'first');
      else triggers.get(next)?.()?.focus();
    },
    menus,
  };
  return (
    <BarContext.Provider value={bar}>
      <Polymorphic tag="div" role="menubar" {...{ [COLLECTION]: '' }} {...props} />
    </BarContext.Provider>
  );
}

function useBar() {
  const bar = useContext(BarContext) as (Bar & { menus: Map<string, ReturnType<typeof createMenu>> }) | undefined;
  if (!bar) throw new Error('@brishstack/primitives: a Menubar part must be used inside <Menubar.Root>.');
  return bar;
}

/** One menu of the bar: its `Trigger` and `Content`. */
function MenuOfBar(props: { value: string; children?: Renderable }): Renderable {
  const bar = useBar();
  const menu = createMenu({
    open: () => bar.open() === props.value,
    onOpenChange: (open) => {
      if (open) bar.setOpen(props.value);
      else if (untrack(bar.open) === props.value) bar.setOpen(undefined);
    },
    sibling: (step) => bar.move(props.value, step),
  });
  bar.menus.set(props.value, menu);
  return (
    <ValueContext.Provider value={props.value}>
      <MenuContext.Provider value={menu}>{props.children}</MenuContext.Provider>
    </ValueContext.Provider>
  );
}

function Trigger(props: PartProps<'button'>): Renderable {
  const bar = useBar();
  const menu = useMenu();
  const value = useContext(ValueContext)!;
  const [own, rest] = splitProps(props, ['ref', 'onClick', 'onKeyDown', 'onFocus', 'onPointerEnter']);
  onMount(() => bar.register(value, menu.trigger));
  const stop = () => bar.focused() ?? bar.values()[0];
  return (
    <Polymorphic
      tag="button"
      type="button"
      role="menuitem"
      {...rest}
      {...{ [ITEM]: '' }}
      id={menu.ids.trigger}
      tabindex={stop() === value ? 0 : -1}
      aria-haspopup="menu"
      aria-expanded={menu.open() ? 'true' : 'false'}
      data-state={menu.open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, menu.setTrigger)}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, () => bar.setFocused(value))}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () =>
        menu.setOpen(!untrack(menu.open), 'first'),
      )}
      // With one menu open, pointing at another opens it.
      onPointerEnter={composeHandlers(
        own.onPointerEnter as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          const open = untrack(bar.open);
          if (event.pointerType === 'mouse' && open !== undefined && open !== value) menu.setOpen(true, 'menu');
        },
      )}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            menu.setOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
          } else onRovingKey(event, { orientation: 'horizontal' });
        },
      )}
    />
  );
}

/** A row of menus, as an application's menu bar. Name `Root` with `aria-label`. */
export const Menubar = {
  Root,
  Menu: MenuOfBar,
  Trigger,
  Content: MenuContent,
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  Group: MenuGroup,
  Label: MenuLabel,
  Separator: MenuSeparator,
  Sub: MenuSub,
  SubTrigger: MenuSubTrigger,
  SubContent: MenuContent,
};
