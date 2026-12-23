import { createContext, onCleanup, onMount, type Renderable, Show, splitProps, useContext } from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { DirectionContext, portalDir } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPresence } from '../internal/presence.js';
import { warn } from '../internal/warn.js';
import { createDialog, type DialogApi, type DialogOptions } from './create-dialog.js';

export const DialogContext = createContext<DialogApi | undefined>(undefined);

function useDialog(): DialogApi {
  const dialog = useContext(DialogContext);
  if (!dialog) throw new Error('@brishstack/primitives: a Dialog part must be used inside <Dialog.Root>.');
  return dialog;
}

export type DialogRootProps = Omit<DialogOptions, 'open' | 'role' | 'initialFocus'> & {
  /** The open state, when you own it. */
  open?: boolean | undefined;
  children?: Renderable;
};

/** `Root`'s props as options, read when used, so they stay live. */
export function rootOptions(props: DialogRootProps): DialogOptions {
  return {
    open: () => props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: (open) => props.onOpenChange?.(open),
    get modal() {
      return props.modal;
    },
    get closeOnEscape() {
      return props.closeOnEscape;
    },
    get closeOnOutsidePress() {
      return props.closeOnOutsidePress;
    },
    get labels() {
      return props.labels;
    },
    onOpenAutoFocus: (event) => props.onOpenAutoFocus?.(event),
    onCloseAutoFocus: (event) => props.onCloseAutoFocus?.(event),
    onEscapeKeyDown: (event) => props.onEscapeKeyDown?.(event),
    onPointerDownOutside: (event) => props.onPointerDownOutside?.(event),
  };
}

function Root(props: DialogRootProps): Renderable {
  const dialog = createDialog(rootOptions(props));
  return <DialogContext.Provider value={dialog}>{props.children}</DialogContext.Provider>;
}

function Trigger(props: PartProps<'button'>): Renderable {
  const dialog = useDialog();
  // The trigger's id is not referenced by any ARIA attribute, so one you set wins.
  const [own, rest] = splitProps(props, ['onClick', 'ref', 'id']);
  const base = dialog.getTriggerProps();
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      {...rest}
      {...base}
      id={own.id ?? base.id}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
      ref={mergeRefs(own.ref as never, base.ref)}
    />
  );
}

function Overlay(props: PartProps<'div'>): Renderable {
  const dialog = useDialog();
  const presence = createPresence(dialog.open);
  const [own, rest] = splitProps(props, ['ref']);
  return (
    <Show when={presence.mounted() && dialog.modal()}>
      <Portal>
        <Polymorphic
          tag="div"
          {...rest}
          {...dialog.getOverlayProps()}
          ref={mergeRefs(own.ref as never, presence.ref)}
        />
      </Portal>
    </Show>
  );
}

function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const dialog = useDialog();
  const direction = useContext(DirectionContext);
  const [own, rest] = splitProps(props, ['ref', 'presence']);
  onCleanup(() => dialog.registerContent(undefined));
  const base = dialog.getContentProps();
  return (
    <Polymorphic
      tag="div"
      dir={portalDir(dialog.trigger(), direction)}
      {...rest}
      {...base}
      ref={mergeRefs(own.ref as never, base.ref, own.presence.ref)}
    />
  );
}

function Content(props: PartProps<'div'>): Renderable {
  const dialog = useDialog();
  const presence = createPresence(dialog.open);
  return (
    <Show when={presence.mounted()}>
      <Portal>
        <ContentElement {...props} presence={presence} />
      </Portal>
    </Show>
  );
}

function Title(props: PartProps<'h2'>): Renderable {
  const dialog = useDialog();
  onMount(() => dialog.registerTitle());
  return <Polymorphic tag="h2" {...props} {...dialog.getTitleProps()} />;
}

function Description(props: PartProps<'p'>): Renderable {
  const dialog = useDialog();
  onMount(() => dialog.registerDescription());
  return <Polymorphic tag="p" {...props} {...dialog.getDescriptionProps()} />;
}

function Close(props: PartProps<'button'>): Renderable {
  const dialog = useDialog();
  const [own, rest] = splitProps(props, ['onClick', 'children']);
  const base = dialog.getCloseProps();
  const hasText = () => own.children !== undefined && own.children !== null && own.children !== false;
  warn(
    !hasText() && !dialog.labels?.close,
    'Dialog.Close has no text and no labels.close, so it has no accessible name.',
  );
  return (
    <Polymorphic
      tag="button"
      type={props.as === undefined || props.as === 'button' ? 'button' : undefined}
      aria-label={hasText() ? undefined : dialog.labels?.close}
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, base.onClick)}
    >
      {own.children}
    </Polymorphic>
  );
}

/** The parts of a dialog: `Root` owns the state, and the others read it. */
export const Dialog = { Root, Trigger, Overlay, Content, Title, Description, Close };
