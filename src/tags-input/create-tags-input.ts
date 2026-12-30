import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface TagsInputOptions {
  value?: (() => string[] | undefined) | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The most tags. */
  max?: (() => number | undefined) | undefined;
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
  return {
    values,
    /** False when a text was turned away for want of room, so the box can keep it. */
    add(texts: string[]) {
      const [added, left] = newTags(untrack(values), texts, options.max?.());
      if (added.length) setValues([...untrack(values), ...added]);
      return !left.length;
    },
    remove: (value: string) => setValues(untrack(values).filter((v) => v !== value)),
  };
}
