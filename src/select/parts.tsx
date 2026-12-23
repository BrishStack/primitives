import { FormValue } from '../internal/form-input.js';
import {
  createContext,
  effect,
  onCleanup,
  onMount,
  type Renderable,
  signal,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { DirectionContext, portalDir } from '../internal/direction.js';
import { toFront } from '../internal/to-front.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { registerLayer } from '../internal/layers.js';
import { enabledOptions } from '../internal/options.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createTypeahead } from '../internal/typeahead.js';
import { createPosition, type Placement } from '../positioning/index.js';
import { createSelect } from './create-select.js';

export type SelectRootProps = {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  name?: string | undefined;
  placement?: Placement | undefined;
  offset?: number | undefined;
  children?: Renderable;
};

interface SelectState {
  ids: Record<'trigger' | 'content', string>;
  value: () => string | undefined;
  open: () => boolean;
  disabled: () => boolean;
  required: () => boolean;
  label: () => string | undefined;
  choose: (value: string) => void;
  setOpen: (open: boolean) => void;
  setLabel: (value: string, label: string) => void;
  trigger: () => HTMLElement | undefined;
  content: () => HTMLElement | undefined;
  setTrigger: (el: HTMLElement) => void;
  setContent: (el: HTMLElement) => void;
  typeahead: ReturnType<typeof createTypeahead>;
  position: ReturnType<typeof createPosition>;
}

const SelectContext = createContext<SelectState | undefined>(undefined);

function useSelect(): SelectState {
  const select = useContext(SelectContext);
  if (!select) throw new Error('@brishstack/primitives: a Select part must be used inside <Select.Root>.');
  return select;
}

function Root(props: SelectRootProps): Renderable {
  const api = createSelect({
    value: () => props.value,
    defaultValue: props.defaultValue,
    onValueChange: (next) => props.onValueChange?.(next),
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (next) => props.onOpenChange?.(next),
    disabled: () => props.disabled,
  });
  const { value, open } = api;
  const [trigger, setTrigger] = signal<HTMLElement | undefined>(undefined);
  const [content, setContent] = signal<HTMLElement | undefined>(undefined);
  const close = () => api.setOpen(false);

  const position = createPosition({
    anchor: trigger,
    floating: content,
    open,
    placement: () => props.placement ?? 'bottom-start',
    offset: props.offset,
    sizeToAnchor: false,
  });

  effect(() => {
    const node = content();
    if (!open() || !node) return;
    onCleanup(
      registerLayer({
        node: () => node,
        trigger,
        dismissOnFocusOutside: true,
        onEscape: (event) => {
          event.preventDefault();
          close();
          trigger()?.focus();
        },
        onOutsidePress: close,
      }),
    );
  });

  const state: SelectState = {
    ...api,
    required: () => Boolean(props.required),
    choose(next) {
      api.choose(next);
      untrack(trigger)?.focus();
    },
    trigger,
    content,
    setTrigger,
    setContent,
    typeahead: createTypeahead(),
    position,
  };
  return (
    <SelectContext.Provider value={state}>
      {props.children}
      {props.name !== undefined && (
        <FormValue name={props.name} value={value() ?? ''} required={props.required} disabled={props.disabled} />
      )}
    </SelectContext.Provider>
  );
}

/** Focuses the chosen option, or the first, after the list has been shown. */
function focusChosen(select: SelectState): void {
  const items = enabledOptions(untrack(select.content));
  (items.find((item) => item.getAttribute('aria-selected') === 'true') ?? items[0])?.focus();
}

function Trigger(props: PartProps<'button'>): Renderable {
  const select = useSelect();
  const [own, rest] = splitProps(props, ['id', 'onClick', 'onKeyDown', 'ref']);
  const openOn = (event: KeyboardEvent) => {
    if (select.disabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      select.setOpen(true);
      focusChosen(select);
    } else if (event.key.length === 1) {
      // Typing on the closed select chooses, as a native select does.
      const items = enabledOptions(untrack(select.content));
      const current = items.find((item) => item.getAttribute('aria-selected') === 'true');
      select.typeahead(items, event.key, current)?.click();
    }
  };
  return (
    <Polymorphic
      tag="button"
      type="button"
      {...rest}
      id={own.id ?? select.ids.trigger}
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={select.open() ? 'true' : 'false'}
      aria-controls={select.ids.content}
      aria-required={select.required() ? 'true' : undefined}
      disabled={select.disabled()}
      data-state={select.open() ? 'open' : 'closed'}
      data-placeholder={select.value() === undefined ? '' : undefined}
      ref={mergeRefs<HTMLElement>(own.ref as never, select.setTrigger)}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => {
        const next = !untrack(select.open);
        select.setOpen(next);
        if (next) focusChosen(select);
      })}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, openOn)}
    />
  );
}

/** The chosen option's text, or `placeholder`. */
function Value(props: PartProps<'span'> & { placeholder?: string | undefined }): Renderable {
  const select = useSelect();
  const [own, rest] = splitProps(props, ['placeholder']);
  return (
    <Polymorphic tag="span" {...rest}>
      {select.label() ?? own.placeholder}
    </Polymorphic>
  );
}

/**
 * The list, in the page body. It stays in the page while closed, `hidden`, so that the trigger can
 * show the chosen option's text; style the open state with `data-state`.
 */
function Content(props: PartProps<'div'>): Renderable {
  const select = useSelect();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref', 'onKeyDown']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    const node = element();
    if (node) Object.assign(node.style, select.position.styles());
  });
  effect(() => {
    const node = element();
    if (node && select.open()) untrack(() => toFront(node));
  });
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const items = enabledOptions(event.currentTarget as Element);
    const current = event.target as HTMLElement;
    const at = items.indexOf(current);
    let next: HTMLElement | undefined;
    if (event.key === 'Tab') {
      // The list is at the end of the page: the browser moves on from the trigger instead.
      untrack(select.trigger)?.focus();
      select.setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') next = items[Math.min(at + 1, items.length - 1)];
    else if (event.key === 'ArrowUp') next = items[Math.max(at - 1, 0)];
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items[items.length - 1];
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      current.click();
      return;
    } else next = select.typeahead(items, event.key, current);
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  return (
    <Portal>
      <Polymorphic
        tag="div"
        role="listbox"
        dir={portalDir(select.trigger(), direction)}
        aria-labelledby={select.trigger()?.id || select.ids.trigger}
        {...rest}
        id={select.ids.content}
        hidden={!select.open()}
        data-state={select.open() ? 'open' : 'closed'}
        data-placement={select.position.placement()}
        ref={mergeRefs<HTMLElement>(own.ref as never, select.setContent, setElement)}
        onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
      />
    </Portal>
  );
}

function Item(props: PartProps<'div'> & { value: string; disabled?: boolean | undefined }): Renderable {
  const select = useSelect();
  const [own, rest] = splitProps(props, ['value', 'disabled', 'onClick', 'ref']);
  let element: HTMLElement | undefined;
  onMount(() => {
    const node = element;
    if (!node) return;
    const read = () => select.setLabel(own.value, (node.textContent ?? '').trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(node, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  });
  return (
    <Polymorphic
      tag="div"
      role="option"
      {...rest}
      tabindex={-1}
      aria-selected={select.value() === own.value ? 'true' : 'false'}
      aria-disabled={own.disabled ? 'true' : undefined}
      data-state={select.value() === own.value ? 'checked' : 'unchecked'}
      ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
        element = el;
      })}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => {
        if (!own.disabled) select.choose(own.value);
      })}
    />
  );
}

/** A button that opens a list to choose one value from. Name `Trigger` with `aria-label` or a label. */
export const Select = { Root, Trigger, Value, Content, Item };
