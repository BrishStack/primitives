import { childrenOf, describe, each, part } from '../../internal/describe.js';
import { formValue, formValues } from '../../internal/form.js';
import { createTagsInput, type TagsInputApi, type TagsInputOptions } from './create-tags-input.js';

export type TagsInputRootOptions = Omit<TagsInputOptions, 'value' | 'max'> & {
  value?: string[] | undefined;
  /** The most tags. */
  max?: number | undefined;
  name?: string | undefined;
  /** With a name: the form is not sent while there is no tag. */
  required?: boolean | undefined;
};

/** A list of short values typed one after another. */
export const tagsInputParts = describe<TagsInputRootOptions>()({
  name: 'TagsInput',
  create: createTagsInput,
  live: ['value', 'max'],
  root: part(
    'div',
    (tags: TagsInputApi, user: TagsInputRootOptions) => ({
      props: tags.getRootProps(),
      inside: [
        childrenOf(user),
        formValues({
          get name() {
            return user.name;
          },
          values: tags.values,
          get disabled() {
            return user.disabled;
          },
        }),
        formValue({
          get name() {
            return user.required && !tags.values().length ? user.name : undefined;
          },
          value: '',
          required: true,
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    {
      own: ['value', 'defaultValue', 'onValueChange', 'max', 'delimiter', 'disabled', 'name', 'required', 'labels'],
    },
  ),
  parts: {
    /** The tags, one item for each value. */
    List: part('', (tags: TagsInputApi, user: { children: (value: string) => unknown }) => ({
      inside: [
        each(
          tags.values,
          (value) => ({ content: () => user.children(value) }),
          (value) => value,
        ),
      ],
    })),
    Item: part(
      'span',
      (tags: TagsInputApi, user: { value: string }) => {
        const item = () => user.value;
        return { props: tags.getItemProps(item), provide: { ...tags, item } };
      },
      { own: ['value'] },
    ),
    Remove: part(
      'button',
      (tags: TagsInputApi & { item: () => string }) => ({ props: tags.getRemoveProps(tags.item) }),
      { within: 'Item', yields: ['aria-label', 'disabled'] },
    ),
    /** Where tags are typed. Name it with `aria-label` or a label. */
    Input: part('input', (tags: TagsInputApi) => ({ props: tags.getInputProps() })),
  },
});
