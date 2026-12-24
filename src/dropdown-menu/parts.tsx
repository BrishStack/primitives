import { type Renderable, splitProps, untrack } from '@brishstack/js';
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
import type { Placement } from '../positioning/index.js';
import { createDropdownMenu } from './create-dropdown-menu.js';

export type DropdownMenuRootProps = {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: Placement | undefined;
  /** The gap between the button and the menu, in px. */
  offset?: number | undefined;
  children?: Renderable;
};

function Root(props: DropdownMenuRootProps): Renderable {
  const { menu } = createDropdownMenu({
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (next) => props.onOpenChange?.(next),
    placement: () => props.placement,
    offset: () => props.offset,
  });
  return <MenuContext.Provider value={menu}>{props.children}</MenuContext.Provider>;
}

function Trigger(props: PartProps<'button'>): Renderable {
  const menu = useMenu();
  const [own, rest] = splitProps(props, ['id', 'ref', 'onClick', 'onKeyDown']);
  return (
    <Polymorphic
      tag="button"
      type="button"
      {...rest}
      id={own.id ?? menu.ids.trigger}
      aria-haspopup="menu"
      aria-expanded={menu.open() ? 'true' : 'false'}
      aria-controls={menu.open() ? menu.ids.content : undefined}
      data-state={menu.open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, menu.setTrigger)}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () =>
        menu.setOpen(!untrack(menu.open), 'first'),
      )}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          menu.setOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
        },
      )}
    />
  );
}

/** A button that opens a menu of actions. */
export const DropdownMenu = {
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
