import { createContext, onMount, type Renderable, Show, splitProps, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { FormInput } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createRadioGroup, type RadioGroupApi, type RadioGroupOptions } from './create-radio-group.js';

const GroupContext = createContext<
  | (RadioGroupApi & {
      name: () => string | undefined;
      required: () => boolean | undefined;
      initial: string | undefined;
    })
  | undefined
>(undefined);
const ItemContext = createContext<(() => boolean) | undefined>(undefined);

function useGroup() {
  const group = useContext(GroupContext);
  if (!group) throw new Error('@brishstack/primitives: a RadioGroup part must be used inside <RadioGroup.Root>.');
  return group;
}

export type RadioGroupRootProps = PartProps<'div'> &
  Omit<RadioGroupOptions, 'value'> & { value?: string | undefined; name?: string | undefined };

function Root(props: RadioGroupRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'disabled',
    'required',
    'orientation',
    'loop',
    'name',
    'children',
  ]);
  const group = createRadioGroup({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    get disabled() {
      return own.disabled;
    },
    get required() {
      return own.required;
    },
    get orientation() {
      return own.orientation;
    },
    get loop() {
      return own.loop;
    },
  });
  return (
    <GroupContext.Provider
      value={{ ...group, name: () => own.name, required: () => own.required, initial: own.defaultValue }}
    >
      <Polymorphic tag="div" {...rest} {...group.getRootProps()}>
        {own.children}
      </Polymorphic>
    </GroupContext.Provider>
  );
}

function Item(props: PartProps<'button'> & { value: string }): Renderable {
  const group = useGroup();
  const [own, rest] = splitProps(props, ['value', 'ref', 'disabled', 'onClick', 'onKeyDown', 'children']);
  const base = group.getItemProps(own.value, () => Boolean(own.disabled));
  const checked = () => group.value() === own.value;
  let element: HTMLElement | undefined;
  onMount(() => group.register(own.value, () => Boolean(base.disabled), element));
  return (
    <ItemContext.Provider value={checked}>
      <Polymorphic
        tag="button"
        type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
        {...rest}
        {...base}
        ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
          element = el;
        })}
        onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
        onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
      >
        {own.children}
      </Polymorphic>
      {group.name() !== undefined && (
        <FormInput
          type="radio"
          name={group.name() as string}
          value={own.value}
          checked={checked()}
          defaultChecked={group.initial === own.value}
          onReset={group.reset}
          required={group.required()}
          disabled={Boolean(base.disabled)}
        />
      )}
    </ItemContext.Provider>
  );
}

/** Rendered only in the checked item. */
function Indicator(props: PartProps<'span'>): Renderable {
  const checked = useContext(ItemContext);
  if (!checked) throw new Error('@brishstack/primitives: RadioGroup.Indicator must be used inside <RadioGroup.Item>.');
  return (
    <Show when={checked()}>
      <Polymorphic tag="span" data-state="checked" {...props} />
    </Show>
  );
}

/** One choice of several. Name the group with `aria-label`. */
export const RadioGroup = { Root, Item, Indicator };
