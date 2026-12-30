import {
  createContext,
  effect,
  onCleanup,
  type Renderable,
  Show,
  signal,
  splitProps,
  useContext,
} from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { DirectionContext } from '../internal/direction-context.js';
import { portalDir } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPresence } from '../internal/presence.js';
import { createTooltip, type TooltipApi, type TooltipGroup, type TooltipOptions } from './create-tooltip.js';

const GroupContext = createContext<TooltipGroup | undefined>(undefined);
const TooltipContext = createContext<TooltipApi | undefined>(undefined);

function useTooltip(): TooltipApi {
  const tooltip = useContext(TooltipContext);
  if (!tooltip) throw new Error('@brishstack/primitives: a Tooltip part must be used inside <Tooltip.Root>.');
  return tooltip;
}

export interface TooltipProviderProps {
  /** Default 700. */
  openDelay?: number | undefined;
  /** Default 300. */
  closeDelay?: number | undefined;
  /** After a tooltip closes, the next one opens at once within this time. Default 300. */
  skipDelay?: number | undefined;
  children?: Renderable;
}

function Provider(props: TooltipProviderProps): Renderable {
  const group: TooltipGroup = {
    openDelay: () => props.openDelay ?? 700,
    closeDelay: () => props.closeDelay ?? 300,
    skipDelay: () => props.skipDelay ?? 300,
    closedAt: Number.NEGATIVE_INFINITY,
  };
  return <GroupContext.Provider value={group}>{props.children}</GroupContext.Provider>;
}

export type TooltipRootProps = Omit<TooltipOptions, 'open' | 'group'> & {
  open?: boolean | undefined;
  children?: Renderable;
};

function Root(props: TooltipRootProps): Renderable {
  const tooltip = createTooltip({
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (open) => props.onOpenChange?.(open),
    get openDelay() {
      return props.openDelay;
    },
    get closeDelay() {
      return props.closeDelay;
    },
    get placement() {
      return props.placement;
    },
    get offset() {
      return props.offset;
    },
    get disabled() {
      return props.disabled;
    },
    get dir() {
      return props.dir;
    },
    group: useContext(GroupContext),
  });
  return <TooltipContext.Provider value={tooltip}>{props.children}</TooltipContext.Provider>;
}

type Handler = ((event: never) => void) | undefined;
const compose = (user: unknown, own: (event: never) => void) =>
  composeHandlers(user as Handler, own as (event: Event) => void);

function Trigger(props: PartProps<'button'>): Renderable {
  const tooltip = useTooltip();
  const [own, rest] = splitProps(props, [
    'id',
    'ref',
    'aria-describedby',
    'onPointerEnter',
    'onPointerLeave',
    'onPointerDown',
    'onFocus',
    'onBlur',
  ]);
  const base = tooltip.getTriggerProps();
  onCleanup(() => tooltip.registerTrigger(undefined));
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      id={own.id ?? tooltip.ids.trigger}
      data-state={base['data-state']}
      aria-describedby={[own['aria-describedby'], base['aria-describedby']].filter(Boolean).join(' ') || undefined}
      onPointerEnter={compose(own.onPointerEnter, base.onPointerEnter)}
      onPointerLeave={compose(own.onPointerLeave, base.onPointerLeave)}
      onPointerDown={compose(own.onPointerDown, base.onPointerDown)}
      onFocus={compose(own.onFocus, base.onFocus)}
      onBlur={compose(own.onBlur, base.onBlur)}
      ref={mergeRefs(own.ref as never, base.ref)}
    />
  );
}

function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const tooltip = useTooltip();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref', 'presence', 'onPointerEnter', 'onPointerLeave']);
  const base = tooltip.getContentProps();
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  onCleanup(() => tooltip.registerContent(undefined));
  effect(() => {
    const node = element();
    if (node) Object.assign(node.style, tooltip.position.styles());
  });
  return (
    <Polymorphic
      tag="div"
      dir={portalDir(tooltip.trigger(), direction)}
      {...rest}
      id={base.id}
      role={base.role}
      data-state={base['data-state']}
      data-placement={tooltip.position.placement()}
      onPointerEnter={compose(own.onPointerEnter, base.onPointerEnter)}
      onPointerLeave={compose(own.onPointerLeave, base.onPointerLeave)}
      ref={mergeRefs(own.ref as never, base.ref, own.presence.ref, setElement)}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const tooltip = useTooltip();
  const presence = createPresence(tooltip.open);
  return (
    <Show when={presence.mounted()}>
      <Portal>
        <ContentElement {...props} presence={presence} />
      </Portal>
    </Show>
  );
}

/** The parts of a tooltip. `Provider` is optional, and shares delays between tooltips. */
export const Tooltip = { Provider, Root, Trigger, Content };
