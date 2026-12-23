import { type Renderable, splitProps, untrack } from '@brishstack/js';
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
import type { Placement } from '../positioning/index.js';

export type DropdownMenuRootProps = {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: Placement | undefined;
  children?: Renderable;
};

function Root(props: DropdownMenuRootProps): Renderable {
  const [open, setOpen] = createControllable({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (next) => props.onOpenChange?.(next),
  });
  const menu = createMenu({
    open,
    onOpenChange: setOpen,
    placement: () => props.placement ?? 'bottom-start',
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
