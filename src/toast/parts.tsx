import { createContext, effect, For, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import type { ToastData, Toaster } from './create-toaster.js';

const ToasterContext = createContext<Toaster | undefined>(undefined);
const ToastContext = createContext<ToastData | undefined>(undefined);

function useToast(): { toaster: Toaster; toast: ToastData } {
  const toaster = useContext(ToasterContext);
  const toast = useContext(ToastContext);
  if (!toaster || !toast) throw new Error('@brishstack/primitives: a Toast part must be used inside <Toast.Viewport>.');
  return { toaster, toast };
}

/** Where toasts show: a named region whose list is announced politely. Render one, early. */
function Viewport(
  props: Omit<PartProps<'div'>, 'children'> & {
    toaster: Toaster;
    label: string;
    children: (toast: ToastData) => Renderable;
  },
): Renderable {
  const [own, rest] = splitProps(props, ['toaster', 'label', 'children']);
  // Each holds the timers on its own; they run again when neither does.
  const held = { pointer: false, focus: false };
  const hold = (by: keyof typeof held, on: boolean) => {
    held[by] = on;
    if (held.pointer || held.focus) own.toaster.pause();
    else own.toaster.resume();
  };
  effect(() => {
    if (!own.toaster.toasts().length) held.pointer = held.focus = false;
  });
  return (
    <ToasterContext.Provider value={own.toaster}>
      <Polymorphic tag="div" role="region" aria-label={own.label} tabindex={-1} data-bs-live="" {...rest}>
        {/* The list is in the page before any toast, so that screen readers hear the first one. */}
        <ol
          aria-live="polite"
          onPointerEnter={() => hold('pointer', true)}
          onPointerLeave={() => hold('pointer', false)}
          onFocusIn={() => hold('focus', true)}
          onFocusOut={(event: FocusEvent) => {
            const list = event.currentTarget as Element;
            if (!list.contains(event.relatedTarget as Node | null)) hold('focus', false);
          }}
        >
          <For each={own.toaster.toasts()}>{(toast) => own.children(toast)}</For>
        </ol>
      </Polymorphic>
    </ToasterContext.Provider>
  );
}

/** Removes a toast; focus inside it moves to the region instead of being lost. */
function dismiss(toaster: Toaster, id: string, from: Element) {
  const item = from.closest('li');
  if (item?.contains(document.activeElement)) item.closest<HTMLElement>('[role="region"]')?.focus();
  toaster.remove(id);
}

function Root(props: PartProps<'li'> & { toast: ToastData }): Renderable {
  const toaster = useContext(ToasterContext);
  if (!toaster) throw new Error('@brishstack/primitives: Toast.Root must be used inside <Toast.Viewport>.');
  const [own, rest] = splitProps(props, ['toast', 'onKeyDown', 'children']);
  return (
    <ToastContext.Provider value={own.toast}>
      <Polymorphic
        tag="li"
        // The alert inside says it; the list around it must not say it again.
        aria-live={own.toast.urgent ? 'off' : undefined}
        tabindex={0}
        {...rest}
        onKeyDown={composeHandlers(
          own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
          (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss(toaster, own.toast.id, event.target as Element);
          },
        )}
      >
        {/* The item stays one of the list. With no box of its own, this leaves the layout to the item. */}
        <div role={own.toast.urgent ? 'alert' : undefined} style="display:contents">
          {own.children}
        </div>
      </Polymorphic>
    </ToastContext.Provider>
  );
}

function Title(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" {...props} />;
}

function Description(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" {...props} />;
}

function Close(props: PartProps<'button'>): Renderable {
  const { toaster, toast } = useToast();
  const [own, rest] = splitProps(props, ['onClick']);
  return (
    <Polymorphic
      tag="button"
      type="button"
      {...rest}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, (event: Event) =>
        dismiss(toaster, toast.id, event.currentTarget as Element),
      )}
    />
  );
}

/** Short messages that leave on their own. */
export const Toast = { Viewport, Root, Title, Description, Close };
