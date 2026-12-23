import { onCleanup, type Renderable, splitProps } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import {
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
import { createContextMenu } from './create-context-menu.js';

export type ContextMenuRootProps = {
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children?: Renderable;
};

/** How the trigger reaches the root menu's `openAt`. */
const openers = new WeakMap<object, (x: number, y: number) => void>();

function Root(props: ContextMenuRootProps): Renderable {
  const { menu, openAt } = createContextMenu({
    open: () => props.open,
    onOpenChange: (next) => props.onOpenChange?.(next),
  });
  openers.set(menu, openAt);
  return <MenuContext.Provider value={menu}>{props.children}</MenuContext.Provider>;
}

/** The area that has the menu: right-click, Shift+F10, the menu key or a long touch opens it. */
function Trigger(props: PartProps<'div'>): Renderable {
  const menu = useMenu();
  const [own, rest] = splitProps(props, [
    'ref',
    'onContextMenu',
    'onPointerDown',
    'onPointerMove',
    'onPointerUp',
    'onPointerCancel',
  ]);
  // iOS sends no `contextmenu` for a long touch, so it is timed here.
  let timer: ReturnType<typeof setTimeout> | undefined;
  let from = { x: 0, y: 0 };
  const cancel = () => clearTimeout(timer);
  onCleanup(cancel);
  return (
    <Polymorphic
      tag="div"
      {...rest}
      data-state={menu.open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, menu.setTrigger)}
      onPointerDown={composeHandlers(
        own.onPointerDown as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          cancel();
          if (event.pointerType === 'mouse') return;
          from = { x: event.clientX, y: event.clientY };
          timer = setTimeout(() => openers.get(menu)?.(from.x, from.y), 700);
        },
      )}
      // A finger that moves is scrolling or dragging.
      onPointerMove={composeHandlers(
        own.onPointerMove as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > 10) cancel();
        },
      )}
      onPointerUp={composeHandlers(own.onPointerUp as ((event: PointerEvent) => void) | undefined, cancel)}
      onPointerCancel={composeHandlers(own.onPointerCancel as ((event: PointerEvent) => void) | undefined, cancel)}
      onContextMenu={composeHandlers(
        own.onContextMenu as ((event: MouseEvent) => void) | undefined,
        (event: MouseEvent) => {
          event.preventDefault();
          cancel();
          openers.get(menu)?.(event.clientX, event.clientY);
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
