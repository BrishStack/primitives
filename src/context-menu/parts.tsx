import { type Renderable, signal, splitProps } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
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
import type { VirtualElement } from '../positioning/index.js';

export type ContextMenuRootProps = {
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: Renderable;
};

/** The point the menu opens at, kept by the trigger for the root's menu. */
const points = new WeakMap<object, (point: VirtualElement) => void>();

function Root(props: ContextMenuRootProps): Renderable {
  const [open, setOpen] = createControllable({
    value: () => props.open,
    defaultValue: false,
    onChange: (next) => props.onOpenChange?.(next),
  });
  const [point, setPoint] = signal<VirtualElement | undefined>(undefined);
  const menu = createMenu({ open, onOpenChange: setOpen, anchor: point, placement: () => 'bottom-start' });
  points.set(menu, (next) => setPoint(() => next));
  return <MenuContext.Provider value={menu}>{props.children}</MenuContext.Provider>;
}

/** The area that has the menu: right-click, long press, Shift+F10 or the menu key opens it. */
function Trigger(props: PartProps<'div'>): Renderable {
  const menu = useMenu();
  const [own, rest] = splitProps(props, ['ref', 'onContextMenu']);
  return (
    <Polymorphic
      tag="div"
      {...rest}
      data-state={menu.open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, menu.setTrigger)}
      onContextMenu={composeHandlers(
        own.onContextMenu as ((event: MouseEvent) => void) | undefined,
        (event: MouseEvent) => {
          event.preventDefault();
          const { clientX, clientY } = event;
          points.get(menu)?.({ getBoundingClientRect: () => ({ x: clientX, y: clientY, width: 0, height: 0 }) });
          // Closed first, so that a second right-click moves the menu and takes focus again.
          menu.setOpen(false);
          menu.setOpen(true, 'first');
        },
      )}
    />
  );
}

/** A menu opened on an area by right-click or the menu key. Give `Content` an `aria-label`. */
export const ContextMenu = {
  Root,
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
