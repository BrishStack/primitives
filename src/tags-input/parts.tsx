import { createContext, For, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { warn } from '../internal/warn.js';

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
  /** The accessible name of each remove button. */
  labels?: { remove?: ((value: string) => string) | undefined } | undefined;
};

interface TagsState {
  values: () => string[];
  add: (texts: string[]) => void;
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
    'labels',
    'children',
  ]);
  const [values, setValues] = createControllable<string[]>({
    value: () => own.value,
    defaultValue: own.defaultValue ?? [],
    onChange: (next) => own.onValueChange?.(next),
  });
  const state: TagsState = {
    values,
    add(texts) {
      const next = [...untrack(values)];
      for (const text of texts.map((t) => t.trim())) {
        if (text && !next.includes(text) && next.length < (own.max ?? Number.POSITIVE_INFINITY)) next.push(text);
      }
      if (next.length !== untrack(values).length) setValues(next);
    },
    remove: (value) => setValues(untrack(values).filter((v) => v !== value)),
    delimiter: () => own.delimiter ?? ',',
    disabled: () => Boolean(own.disabled),
    removeLabel: (value) => own.labels?.remove?.(value),
  };
  return (
    <TagsContext.Provider value={state}>
      <Polymorphic tag="div" {...rest} data-disabled={own.disabled ? '' : undefined}>
        {own.children}
        {own.name !== undefined && (
          <For each={values()}>{(value) => <input type="hidden" name={own.name} value={value} />}</For>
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
      aria-label={tags.removeLabel(value())}
      disabled={tags.disabled()}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => tags.remove(untrack(value)))}
    />
  );
}

/** Where tags are typed. Name it with `aria-label` or a label. */
function Input(props: PartProps<'input'>): Renderable {
  const tags = useTags();
  const [own, rest] = splitProps(props, ['onInput', 'onKeyDown', 'onPaste']);
  return (
    <Polymorphic
      tag="input"
      {...rest}
      disabled={tags.disabled()}
      onInput={composeHandlers(own.onInput as ((event: Event) => void) | undefined, (event: Event) => {
        const input = event.target as HTMLInputElement;
        if (!input.value.includes(tags.delimiter())) return;
        tags.add(input.value.split(tags.delimiter()));
        input.value = '';
      })}
      onKeyDown={composeHandlers(
        own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
        (event: KeyboardEvent) => {
          const input = event.target as HTMLInputElement;
          // Enter that ends an input method's composition is part of the typing, not a new tag.
          if (event.key === 'Enter' && !event.isComposing && input.value.trim()) {
            event.preventDefault();
            tags.add([input.value]);
            input.value = '';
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
          tags.add(text.split(tags.delimiter()));
        },
      )}
    />
  );
}

/** A list of short values typed one after another. */
export const TagsInput = { Root, List, Item, Remove, Input };
