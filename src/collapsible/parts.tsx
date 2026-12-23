import { createContext, effect, type Renderable, Show, signal, splitProps, useContext } from '@brishstack/js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPresence } from '../internal/presence.js';
import { type CollapsibleApi, type CollapsibleOptions, createCollapsible } from './create-collapsible.js';

export const CollapsibleContext = createContext<CollapsibleApi | undefined>(undefined);

function useCollapsible(): CollapsibleApi {
  const api = useContext(CollapsibleContext);
  if (!api) throw new Error('@brishstack/primitives: a Collapsible part must be used inside <Collapsible.Root>.');
  return api;
}

export type CollapsibleRootProps = PartProps<'div'> & Omit<CollapsibleOptions, 'open'> & { open?: boolean | undefined };

function Root(props: CollapsibleRootProps): Renderable {
  const [own, rest] = splitProps(props, ['open', 'defaultOpen', 'onOpenChange', 'disabled', 'children']);
  const api = createCollapsible({
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (value) => own.onOpenChange?.(value),
    get disabled() {
      return own.disabled;
    },
  });
  return (
    <CollapsibleContext.Provider value={api}>
      <Polymorphic tag="div" {...rest} {...api.getRootProps()}>
        {own.children}
      </Polymorphic>
    </CollapsibleContext.Provider>
  );
}

function Trigger(props: PartProps<'button'>): Renderable {
  const api = useCollapsible();
  const [own, rest] = splitProps(props, ['id', 'onClick']);
  const base = api.getTriggerProps();
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      {...base}
      id={own.id ?? base.id}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
    />
  );
}

/**
 * Its height is set as `--bs-collapsible-content-height`, so an open or close can be animated in CSS.
 * The content is removed once its closing animation ends.
 */
function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const api = useCollapsible();
  const [own, rest] = splitProps(props, ['ref', 'presence']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  // Measured on each change of state, while the content is there at its full height.
  effect(() => {
    api.open();
    const node = element();
    if (node) node.style.setProperty('--bs-collapsible-content-height', `${node.scrollHeight}px`);
  });
  return (
    <Polymorphic
      tag="div"
      {...rest}
      {...api.getContentProps()}
      ref={mergeRefs<HTMLElement>(own.ref as never, own.presence.ref, setElement)}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const api = useCollapsible();
  const presence = createPresence(api.open);
  return (
    <Show when={presence.mounted()}>
      <ContentElement {...props} presence={presence} />
    </Show>
  );
}

/** A section that shows and hides: `Root`, its `Trigger`, and the `Content`. */
export const Collapsible = { Root, Trigger, Content };
