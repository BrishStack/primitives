import { createContext, onMount, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createToggleGroup, type ToggleGroupApi, type ToggleGroupOptions } from './create-toggle-group.js';

const GroupContext = createContext<ToggleGroupApi | undefined>(undefined);

export type ToggleGroupRootProps = PartProps<'div'> &
  Omit<ToggleGroupOptions, 'value'> & { value?: string | string[] | undefined };

function Root(props: ToggleGroupRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'type',
    'value',
    'defaultValue',
    'onValueChange',
    'disabled',
    'orientation',
    'loop',
    'children',
  ]);
  const group = createToggleGroup({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    get type() {
      return own.type;
    },
    get disabled() {
      return own.disabled;
    },
    get orientation() {
      return own.orientation;
    },
    get loop() {
      return own.loop;
    },
  });
  return (
    <GroupContext.Provider value={group}>
      <Polymorphic tag="div" {...rest} {...group.getRootProps()}>
        {own.children}
      </Polymorphic>
    </GroupContext.Provider>
  );
}

function Item(props: PartProps<'button'> & { value: string }): Renderable {
  const group = useContext(GroupContext);
  if (!group) throw new Error('@brishstack/primitives: ToggleGroup.Item must be used inside <ToggleGroup.Root>.');
  const [own, rest] = splitProps(props, ['value', 'disabled', 'onClick', 'onFocus', 'onKeyDown']);
  const base = group.getItemProps(own.value, () => Boolean(own.disabled));
  onMount(() => group.register(own.value));
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      {...base}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, base.onFocus)}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
    />
  );
}

/** Related toggle buttons. Name the group with `aria-label`. */
export const ToggleGroup = { Root, Item };
