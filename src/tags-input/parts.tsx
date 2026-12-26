import { createContext, For, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { FormValue } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { warn } from '../internal/warn.js';
import { createTagsInput, newTags } from './create-tags-input.js';

export type TagsInputRootProps = PartProps<'div'> & {
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The most tags. */
  max?: number | undefined;
  /** Typing or pasting this ends a tag. Default `','`. */
  delimiter?: string | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
  /** With a name: the form is not sent while there is no tag. */
  required?: boolean | undefined;
  /** The accessible name of each remove button. */
  labels?: { remove?: ((value: string) => string) | undefined } | undefined;
};

interface TagsState {
  values: () => string[];
  /** Returns the new tags, and the texts that found no room, for the field. */
  add: (texts: string[]) => [added: string[], left: string[]];
  remove: (value: string) => void;
  delimiter: () => string;
  disabled: () => boolean;
  removeLabel: (value: string) => string | undefined;
}

const TagsContext = createContext<TagsState | undefined>(undefined);
const TagContext = createContext<(() => string) | undefined>(undefined);

function useTags(): TagsState {
  const tags = useContext(TagsContext);
  if (!tags) throw new Error('@brishstack/primitives: a TagsInput part must be used inside <TagsInput.Root>.');
  return tags;
}

function Root(props: TagsInputRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'max',
    'delimiter',
    'disabled',
    'name',
    'required',
    'labels',
    'children',
  ]);
  const tags = createTagsInput({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    max: () => own.max,
  });
  const state: TagsState = {
    ...tags,
    add(texts) {
      // Before adding: a parent that owns the tags may change them later.
      const split = newTags(untrack(tags.values), texts, own.max);
      tags.add(texts);
      return split;
    },
    delimiter: () => own.delimiter ?? ',',
    disabled: () => Boolean(own.disabled),
    removeLabel: (value) => own.labels?.remove?.(value),
  };
  return (
    <TagsContext.Provider value={state}>
      <Polymorphic tag="div" data-bs-tags="" {...rest} data-disabled={own.disabled ? '' : undefined}>
        {own.children}
        {own.name !== undefined && (
          <For each={tags.values()}>
            {(value) => <input type="hidden" name={own.name} value={value} disabled={own.disabled} />}
          </For>
        )}
        {own.name !== undefined && own.required && !tags.values().length && (
          <FormValue name={own.name} value="" required disabled={own.disabled} />
        )}
      </Polymorphic>
    </TagsContext.Provider>
  );
}

/** The tags, one item for each value. */
function List(props: { children: (value: string) => Renderable }): Renderable {
  const tags = useTags();
  return <For each={tags.values()}>{(value) => props.children(value)}</For>;
}

function Item(props: PartProps<'span'> & { value: string }): Renderable {
  const [own, rest] = splitProps(props, ['value', 'children']);
  return (
    <TagContext.Provider value={() => own.value}>
      <Polymorphic tag="span" {...rest} data-value={own.value}>
        {own.children}
      </Polymorphic>
    </TagContext.Provider>
  );
}

function Remove(props: PartProps<'button'>): Renderable {
  const tags = useTags();
  const value = useContext(TagContext);
  if (!value) throw new Error('@brishstack/primitives: TagsInput.Remove must be used inside <TagsInput.Item>.');
  const [own, rest] = splitProps(props, ['onClick']);
  warn(!tags.removeLabel(value()), 'TagsInput.Remove has no labels.remove, so each button needs its own name.');
  return (
    <Polymorphic
      tag="button"
      type="button"
      data-bs-remove=""
      aria-label={tags.removeLabel(value())}
      disabled={tags.disabled()}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, (event: Event) => {
        const button = event.currentTarget as HTMLElement;
        const root = button.closest('[data-bs-tags]');
        const focused = document.activeElement === button;
        const at = [...(root?.querySelectorAll('[data-bs-remove]') ?? [])].indexOf(button);
        tags.remove(untrack(value));
        if (!focused || button.isConnected) return;
        // The button went with its tag: on to the next one, or back to typing.
        const next = root?.querySelectorAll<HTMLElement>('[data-bs-remove]')[at];
        (next ?? root?.querySelector<HTMLElement>('[data-bs-tags-input]'))?.focus();
      })}
    />
  );
}

/** Where tags are typed. Name it with `aria-label` or a label. */
function Input(props: PartProps<'input'>): Renderable {
  const tags = useTags();
  const [own, rest] = splitProps(props, ['onInput', 'onKeyDown', 'onPaste']);
  /** Makes tags of the text in the field. What finds no room stays, and with room for nothing all stays as it is. */
  const take = (input: HTMLInputElement) => {
    const [added, left] = tags.add(input.value.split(tags.delimiter()));
    if (added.length || !left.length) input.value = left.join(tags.delimiter());
  };
  return (
    <Polymorphic
      tag="input"
      data-bs-tags-input=""
      {...rest}
      disabled={tags.disabled()}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, (event: Event) => {
        const input = event.target as HTMLInputElement;
        const { data, inputType } = event as InputEvent;
        // Only a delimiter ends a tag: another key, beside texts that stayed, would make one of half a word.
        const before = input.value.slice(0, input.selectionEnd ?? undefined);
        const ended = data
          ? data.includes(tags.delimiter()) || before.endsWith(tags.delimiter())
          : !inputType?.startsWith('delete');
        if (ended && input.value.includes(tags.delimiter())) take(input);
      })}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          const input = event.target as HTMLInputElement;
          // Enter that ends an input method's composition is part of the typing, not a new tag.
          if (event.key === 'Enter' && !event.isComposing && input.value.trim()) {
            event.preventDefault();
            take(input);
          } else if (event.key === 'Backspace' && input.value === '') {
            const last = untrack(tags.values).at(-1);
            if (last !== undefined) tags.remove(last);
          }
        },
      )}
      onPaste={composeHandlers(
        own.onPaste as ((event: ClipboardEvent) => void) | undefined,
        (event: ClipboardEvent) => {
          const text = event.clipboardData?.getData('text') ?? '';
          if (!text.includes(tags.delimiter())) return;
          event.preventDefault();
          const input = event.target as HTMLInputElement;
          const [, left] = tags.add(text.split(tags.delimiter()));
          if (left.length) input.value = (input.value ? [input.value, ...left] : left).join(tags.delimiter());
        },
      )}
    />
  );
}

/** A list of short values typed one after another. */
export const TagsInput = { Root, List, Item, Remove, Input };
