import { createContext, type Renderable, Show, splitProps, useContext, onMount } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createTabs, type TabsApi, type TabsOptions } from './create-tabs.js';

const TabsContext = createContext<TabsApi | undefined>(undefined);

function useTabs(): TabsApi {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error('@brishstack/primitives: a Tabs part must be used inside <Tabs.Root>.');
  return tabs;
}

export type TabsRootProps = PartProps<'div'> & Omit<TabsOptions, 'value'> & { value?: string | undefined };

function Root(props: TabsRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'orientation',
    'activationMode',
    'children',
  ]);
  const tabs = createTabs({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    get orientation() {
      return own.orientation;
    },
    get activationMode() {
      return own.activationMode;
    },
  });
  return (
    <TabsContext.Provider value={tabs}>
      <Polymorphic tag="div" {...rest} data-orientation={own.orientation ?? 'horizontal'}>
        {own.children}
      </Polymorphic>
    </TabsContext.Provider>
  );
}

/** The row (or column) of tabs. Name it with `aria-label`. */
function List(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" {...props} {...useTabs().getListProps()} />;
}

function Trigger(props: PartProps<'button'> & { value: string }): Renderable {
  const tabs = useTabs();
  const [own, rest] = splitProps(props, ['value', 'onClick', 'onFocus', 'onKeyDown', 'disabled', 'ref']);
  const base = tabs.getTriggerProps(own.value);
  let element: HTMLElement | undefined;
  onMount(() => tabs.register(own.value, () => Boolean(own.disabled), element));
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      disabled={own.disabled}
      data-disabled={own.disabled ? '' : undefined}
      {...rest}
      {...base}
      ref={mergeRefs<HTMLElement>(own.ref as never, (el) => {
        element = el;
      })}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, base.onFocus)}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
    />
  );
}

/** A panel. It is in the page only while its tab is selected. */
function Content(props: PartProps<'div'> & { value: string }): Renderable {
  const tabs = useTabs();
  const [own, rest] = splitProps(props, ['value']);
  return (
    <Show when={tabs.selected(own.value)}>
      <Polymorphic tag="div" {...rest} {...tabs.getContentProps(own.value)} />
    </Show>
  );
}

/** Panels shown one at a time, chosen by a row of tabs. */
export const Tabs = { Root, List, Trigger, Content };
