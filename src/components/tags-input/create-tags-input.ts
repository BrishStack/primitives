import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { warn } from '../../internal/warn.js';
import { whenGone } from '../../internal/when-gone.js';

export interface TagsInputOptions {
  value?: (() => string[] | undefined) | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The most tags. */
  max?: (() => number | undefined) | undefined;
  /** Typing or pasting this ends a tag. Default `','`. */
  delimiter?: string | undefined;
  disabled?: boolean | undefined;
  /** The accessible name of each remove button. */
  labels?: { remove?: ((value: string) => string) | undefined } | undefined;
}

export type TagsInputApi = ReturnType<typeof createTagsInput>;

/** Those of `texts` that would be new tags, trimmed and without repeats, and those of them that find no room. */
export function newTags(values: string[], texts: string[], max = Number.POSITIVE_INFINITY): [string[], string[]] {
  const fresh = [...new Set(texts.map((text) => text.trim()))].filter((text) => text && !values.includes(text));
  const room = Math.max(0, max - values.length);
  return [fresh.slice(0, room), fresh.slice(room)];
}

/** A list of short values: trimmed, without repeats. */
export function createTagsInput(options: TagsInputOptions = {}) {
  const [values, setValues] = createControllable<string[]>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? [],
    onChange: (next) => options.onValueChange?.(next),
  });
  const delimiter = () => options.delimiter ?? ',';
  const disabled = () => Boolean(options.disabled);
  const remove = (value: string) => setValues(untrack(values).filter((v) => v !== value));
  /** Adds what there is room for, and returns what is new and what found no room. */
  const take = (texts: string[]) => {
    // Before adding: a parent that owns the tags may change them later.
    const split = newTags(
      untrack(values),
      texts,
      untrack(() => options.max?.()),
    );
    if (split[0].length) setValues([...untrack(values), ...split[0]]);
    return split;
  };
  /** Makes tags of the text in the field. What finds no room stays, and with room for nothing all stays as it is. */
  const takeFrom = (input: HTMLInputElement) => {
    const [added, left] = take(input.value.split(delimiter()));
    if (added.length || !left.length) input.value = left.join(delimiter());
  };
  return {
    values,
    /** False when a text was turned away for want of room, so the box can keep it. */
    add: (texts: string[]) => !take(texts)[1].length,
    remove,
    getRootProps() {
      return {
        'data-bs-tags': '',
        get 'data-disabled'() {
          return disabled() ? '' : undefined;
        },
      };
    },
    getItemProps(value: () => string) {
      return {
        get 'data-value'() {
          return value();
        },
      };
    },
    getRemoveProps(value: () => string) {
      const label = () => options.labels?.remove?.(value());
      warn(!untrack(label), 'TagsInput.Remove has no labels.remove, so each button needs its own name.');
      return {
        'data-bs-remove': '',
        get 'aria-label'() {
          return label();
        },
        get disabled() {
          return disabled();
        },
        onClick(event: Event) {
          const button = event.currentTarget as HTMLElement;
          const root = button.closest('[data-bs-tags]');
          const focused = document.activeElement === button;
          const at = [...(root?.querySelectorAll('[data-bs-remove]') ?? [])].indexOf(button);
          remove(untrack(value));
          if (!focused) return;
          // The button goes with its tag: on to the next one, or back to typing.
          whenGone(button, () => {
            const next = root?.querySelectorAll<HTMLElement>('[data-bs-remove]')[at];
            (next ?? root?.querySelector<HTMLElement>('[data-bs-tags-input]'))?.focus();
          });
        },
      };
    },
    getInputProps() {
      return {
        'data-bs-tags-input': '',
        get disabled() {
          return disabled();
        },
        onInput(event: Event) {
          const input = event.target as HTMLInputElement;
          const { data, inputType } = event as InputEvent;
          // Only a delimiter ends a tag: another key, beside texts that stayed, would make one of half a word.
          const before = input.value.slice(0, input.selectionEnd ?? undefined);
          const ended = data
            ? data.includes(delimiter()) || before.endsWith(delimiter())
            : !inputType?.startsWith('delete');
          if (ended && input.value.includes(delimiter())) takeFrom(input);
        },
        onKeyDown(event: KeyboardEvent) {
          const input = event.target as HTMLInputElement;
          // Enter that ends an input method's composition is part of the typing, not a new tag.
          if (event.key === 'Enter' && !event.isComposing && input.value.trim()) {
            event.preventDefault();
            takeFrom(input);
          } else if (event.key === 'Backspace' && input.value === '') {
            const last = untrack(values).at(-1);
            if (last !== undefined) remove(last);
          }
        },
        onPaste(event: ClipboardEvent) {
          const text = event.clipboardData?.getData('text') ?? '';
          if (!text.includes(delimiter())) return;
          event.preventDefault();
          const input = event.target as HTMLInputElement;
          const [, left] = take(text.split(delimiter()));
          if (left.length) input.value = (input.value ? [input.value, ...left] : left).join(delimiter());
        },
      };
    },
  };
}
