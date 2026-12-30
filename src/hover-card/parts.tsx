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
import type { TooltipApi, TooltipOptions } from '../tooltip/create-tooltip.js';
import { createHoverCard } from './create-hover-card.js';

const CardContext = createContext<TooltipApi | undefined>(undefined);

function useCard(): TooltipApi {
  const card = useContext(CardContext);
  if (!card) throw new Error('@brishstack/primitives: a HoverCard part must be used inside <HoverCard.Root>.');
  return card;
}

export type HoverCardRootProps = Omit<TooltipOptions, 'open' | 'group'> & {
  open?: boolean | undefined;
  children?: Renderable;
};

/** The opening and closing behaviour is a tooltip's, with other delays and placement. */
function Root(props: HoverCardRootProps): Renderable {
  const card = createHoverCard({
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
  });
  return <CardContext.Provider value={card}>{props.children}</CardContext.Provider>;
}

function Trigger(props: PartProps<'a'>): Renderable {
  const card = useCard();
  const [own, rest] = splitProps(props, [
    'ref',
    'onPointerEnter',
    'onPointerLeave',
    'onPointerDown',
    'onFocus',
    'onBlur',
  ]);
  const base = card.getTriggerProps();
  onCleanup(() => card.registerTrigger(undefined));
  const compose = (user: unknown, mine: (event: never) => void) =>
    composeHandlers(user as ((event: Event) => void) | undefined, mine as (event: Event) => void);
  return (
    <Polymorphic
      tag="a"
      {...rest}
      data-state={base['data-state']}
      ref={mergeRefs<HTMLElement>(own.ref as never, base.ref)}
      onPointerEnter={compose(own.onPointerEnter, base.onPointerEnter)}
      onPointerLeave={compose(own.onPointerLeave, base.onPointerLeave)}
      onPointerDown={compose(own.onPointerDown, base.onPointerDown)}
      onFocus={compose(own.onFocus, base.onFocus)}
      onBlur={compose(own.onBlur, base.onBlur)}
    />
  );
}

function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const card = useCard();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref', 'presence', 'onPointerEnter', 'onPointerLeave']);
  const base = card.getContentProps();
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  onCleanup(() => card.registerContent(undefined));
  effect(() => {
    const node = element();
    if (node) Object.assign(node.style, card.position.styles());
  });
  const compose = (user: unknown, mine: (event: never) => void) =>
    composeHandlers(user as ((event: Event) => void) | undefined, mine as (event: Event) => void);
  return (
    <Polymorphic
      tag="div"
      dir={portalDir(card.trigger(), direction)}
      {...rest}
      data-hover-card=""
      data-state={base['data-state']}
      data-placement={card.position.placement()}
      ref={mergeRefs<HTMLElement>(own.ref as never, base.ref, own.presence.ref, setElement)}
      onPointerEnter={compose(own.onPointerEnter, base.onPointerEnter)}
      onPointerLeave={compose(own.onPointerLeave, base.onPointerLeave)}
    />
  );
}

/** A preview for sighted users. Everything in it must also be reachable by following the trigger. */
function Content(props: PartProps<'div'>): Renderable {
  const card = useCard();
  const presence = createPresence(card.open);
  return (
    <Show when={presence.mounted()}>
      <Portal>
        <ContentElement {...props} presence={presence} />
      </Portal>
    </Show>
  );
}

/** A card that previews a link on hover. */
export const HoverCard = { Root, Trigger, Content };
