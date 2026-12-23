import { createContext, For, type Renderable, splitProps, useContext } from '@brishstack/js';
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
  return (
    <ToasterContext.Provider value={own.toaster}>
      <Polymorphic tag="div" role="region" aria-label={own.label} tabindex={-1} {...rest}>
        {/* The list is in the page before any toast, so that screen readers hear the first one. */}
        <ol
          aria-live="polite"
          onPointerEnter={() => own.toaster.pause()}
          onPointerLeave={() => own.toaster.resume()}
          onFocusIn={() => own.toaster.pause()}
          onFocusOut={() => own.toaster.resume()}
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
  const [own, rest] = splitProps(props, ['toast', 'onKeyDown']);
  return (
    <ToastContext.Provider value={own.toast}>
      <Polymorphic
        tag="li"
        role={own.toast.urgent ? 'alert' : undefined}
        tabindex={0}
        {...rest}
        onKeyDown={composeHandlers(
          own.onKeyDown as ((event: KeyboardEvent) => void) | undefined,
          (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss(toaster, own.toast.id, event.target as Element);
          },
        )}
      />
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
