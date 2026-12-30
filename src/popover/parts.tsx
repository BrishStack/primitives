import { effect, onCleanup, type Renderable, Show, signal, splitProps, useContext } from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { Dialog, DialogContext, type DialogRootProps, rootOptions } from '../dialog/parts.js';
import { DirectionContext } from '../internal/direction-context.js';
import { portalDir } from '../internal/direction.js';
import { mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPresence } from '../internal/presence.js';
import { createPopover, type PopoverApi, type PopoverOptions } from './create-popover.js';

export type PopoverRootProps = DialogRootProps &
  Pick<PopoverOptions, 'placement' | 'offset' | 'flip' | 'shift' | 'dir' | 'arrowSize'>;

function usePopover(): PopoverApi {
  const popover = useContext(DialogContext) as Partial<PopoverApi> | undefined;
  if (!popover?.position) throw new Error('@brishstack/primitives: a Popover part must be used inside <Popover.Root>.');
  return popover as PopoverApi;
}

function Root(props: PopoverRootProps): Renderable {
  const popover = createPopover(
    Object.create(rootOptions(props), {
      placement: { get: () => props.placement },
      offset: { get: () => props.offset },
      flip: { get: () => props.flip },
      shift: { get: () => props.shift },
      dir: { get: () => props.dir },
      arrowSize: { get: () => props.arrowSize },
    }) as PopoverOptions,
  );
  return <DialogContext.Provider value={popover}>{props.children}</DialogContext.Provider>;
}

/** Positions the popover against this instead of the trigger. */
function Anchor(props: PartProps<'div'>): Renderable {
  const popover = usePopover();
  const [own, rest] = splitProps(props, ['ref']);
  onCleanup(() => popover.registerAnchor(undefined));
  return <Polymorphic tag="div" {...rest} ref={mergeRefs(own.ref as never, popover.getAnchorProps().ref)} />;
}

function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const popover = usePopover();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref', 'presence', 'aria-label', 'aria-labelledby']);
  onCleanup(() => popover.registerContent(undefined));
  const base = popover.getContentProps();
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    const node = element();
    if (node) Object.assign(node.style, popover.position.styles());
  });
  return (
    <Polymorphic
      tag="div"
      dir={portalDir(popover.trigger(), direction)}
      {...rest}
      {...base}
      data-placement={popover.position.placement()}
      aria-label={own['aria-label']}
      aria-labelledby={own['aria-label'] ? undefined : (own['aria-labelledby'] ?? (popover.trigger()?.id || undefined))}
      ref={mergeRefs(own.ref as never, base.ref, own.presence.ref, setElement)}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const popover = usePopover();
  const presence = createPresence(popover.open);
  return (
    <Show when={presence.mounted()}>
      <Portal>
        <ContentElement {...props} presence={presence} />
      </Portal>
    </Show>
  );
}

/** A small pointer at the anchor. It is placed along the edge facing the anchor; style that edge with `data-placement`. */
function Arrow(props: PartProps<'span'>): Renderable {
  const popover = usePopover();
  const [own, rest] = splitProps(props, ['ref']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  effect(() => {
    const node = element();
    if (!node) return;
    const x = popover.position.arrowX();
    const y = popover.position.arrowY();
    node.style.position = 'absolute';
    node.style.left = x === undefined ? '' : `${x}px`;
    node.style.top = y === undefined ? '' : `${y}px`;
  });
  return (
    <Polymorphic
      tag="span"
      aria-hidden="true"
      data-placement={popover.position.placement()}
      {...rest}
      ref={mergeRefs(own.ref as never, setElement)}
    />
  );
}

/** The parts of a popover. `Trigger` and `Close` are a dialog's. */
export const Popover = { Root, Trigger: Dialog.Trigger, Anchor, Content, Arrow, Close: Dialog.Close };
