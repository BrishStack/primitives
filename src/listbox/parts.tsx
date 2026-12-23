import { createContext, For, onMount, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { enabledOptions } from '../internal/options.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createTypeahead } from '../internal/typeahead.js';
import { createListbox, type ListboxApi } from './create-listbox.js';

export type ListboxRootProps = PartProps<'div'> & {
  /** `'single'` (default) or `'multiple'`. */
  type?: 'single' | 'multiple' | undefined;
  value?: string | string[] | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: never) => void) | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
};

const ListboxContext = createContext<ListboxApi | undefined>(undefined);

const list = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === '' ? [] : [value];

function Root(props: ListboxRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'type',
    'value',
    'defaultValue',
    'onValueChange',
    'disabled',
    'name',
    'children',
    'onKeyDown',
  ]);
  const multiple = () => own.type === 'multiple';
  const state = createListbox({
    multiple,
    value: () => list(own.value),
    defaultValue: list(own.defaultValue),
    onValueChange: (next) => own.onValueChange?.((multiple() ? next : (next[0] ?? '')) as never),
    disabled: () => own.disabled,
  });
  const typeahead = createTypeahead();
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const items = enabledOptions(event.currentTarget as Element);
    const current = event.target as HTMLElement;
    const at = items.indexOf(current);
    let next: HTMLElement | undefined;
    if (event.key === 'ArrowDown') next = items[Math.min(at + 1, items.length - 1)];
    else if (event.key === 'ArrowUp') next = items[Math.max(at - 1, 0)];
    else if (event.key === 'Home') next = items[0];
    else if (event.key === 'End') next = items[items.length - 1];
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      current.click();
      return;
    } else next = typeahead(items, event.key, current);
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  return (
    <ListboxContext.Provider value={state}>
      <Polymorphic
        tag="div"
        role="listbox"
        aria-multiselectable={multiple() ? 'true' : undefined}
        aria-disabled={own.disabled ? 'true' : undefined}
        {...rest}
        onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
      >
        {own.children}
        {own.name !== undefined && (
          <For each={state.values()}>
            {(value) => <input type="hidden" name={own.name} value={value} disabled={own.disabled} />}
          </For>
        )}
      </Polymorphic>
    </ListboxContext.Provider>
  );
}

function Item(props: PartProps<'div'> & { value: string; disabled?: boolean | undefined }): Renderable {
  const listbox = useContext(ListboxContext);
  if (!listbox) throw new Error('@brishstack/primitives: Listbox.Item must be used inside <Listbox.Root>.');
  const [own, rest] = splitProps(props, ['value', 'ref', 'disabled', 'onClick', 'onFocus']);
  const off = () => Boolean(own.disabled) || listbox.disabled();
  let element: HTMLElement | undefined;
  onMount(() => listbox.register(own.value, off, element));
  return (
    <Polymorphic
      tag="div"
      role="option"
      {...rest}
      ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
        element = el;
      })}
      aria-selected={listbox.selected(own.value) ? 'true' : 'false'}
      aria-disabled={off() ? 'true' : undefined}
      data-state={listbox.selected(own.value) ? 'checked' : 'unchecked'}
      tabindex={listbox.tabStop(own.value) && !off() ? 0 : -1}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => {
        if (!off()) listbox.choose(own.value);
      })}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, () =>
        listbox.setFocused(own.value),
      )}
    />
  );
}

/** A list to choose from, one or many. Name it with `aria-label`. */
export const Listbox = { Root, Item };
