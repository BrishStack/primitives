import { type Renderable, splitProps } from '@brishstack/js';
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

/** The area that has the menu: right-click, Shift+F10 or the menu key opens it. Long press works where the browser sends
 * `contextmenu` for it, which iOS does not. */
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
