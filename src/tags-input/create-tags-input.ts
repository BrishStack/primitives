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
    /** False when a text was turned away for want of room, so the box can keep it. */
    add(texts: string[]) {
      const next = [...untrack(values)];
      let full = false;
      for (const text of texts.map((t) => t.trim())) {
        if (!text || next.includes(text)) continue;
        if (next.length < (options.max?.() ?? Number.POSITIVE_INFINITY)) next.push(text);
        else full = true;
      }
      if (next.length !== untrack(values).length) setValues(next);
      return !full;
    },
    remove: (value: string) => setValues(untrack(values).filter((v) => v !== value)),
  };
}
