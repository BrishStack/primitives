import { untrack } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';

export interface TagsInputOptions {
  value?: (() => string[] | undefined) | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The most tags. */
  max?: (() => number | undefined) | undefined;
}

export type TagsInputApi = ReturnType<typeof createTagsInput>;

/** A list of short values: trimmed, without repeats. */
export function createTagsInput(options: TagsInputOptions = {}) {
  const [values, setValues] = createControllable<string[]>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? [],
    onChange: (next) => options.onValueChange?.(next),
  });
  return {
    values,
    add(texts: string[]) {
      const next = [...untrack(values)];
      for (const text of texts.map((t) => t.trim())) {
        if (text && !next.includes(text) && next.length < (options.max?.() ?? Number.POSITIVE_INFINITY))
          next.push(text);
      }
      if (next.length !== untrack(values).length) setValues(next);
    },
    remove: (value: string) => setValues(untrack(values).filter((v) => v !== value)),
  };
}
