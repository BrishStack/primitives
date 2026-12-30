import { signal, untrack } from '@brishstack/signals';

export interface ToastData {
  id: string;
  title?: string | undefined;
  description?: string | undefined;
  /** Interrupts the screen reader (`role="alert"`). For failures, not for news. */
  urgent?: boolean | undefined;
  /** How long it stays, in ms. `Infinity` stays until closed. */
  duration: number;
}

export interface ToasterOptions {
  /** Default 5000. */
  duration?: number | undefined;
  /** The most shown at once; the oldest leaves first. Default 5. */
  max?: number | undefined;
}

export interface Toaster extends ReturnType<typeof createToaster> {}

/** The list of toasts. Create one for the application, and call `add` from anywhere. */
export function createToaster(options: ToasterOptions = {}) {
  const [toasts, setToasts] = signal<ToastData[]>([]);
  const timers = new Map<string, { handle?: ReturnType<typeof setTimeout>; left: number; since: number }>();
  let count = 0;
  let paused = false;
  // The pointer and the focus hold the timers each on its own; they run again when neither does.
  const held = { pointer: false, focus: false };

  const remove = (id: string) => {
    clearTimeout(timers.get(id)?.handle);
    timers.delete(id);
    setToasts(untrack(toasts).filter((t) => t.id !== id));
    // With nothing left there is nothing to hover, and no `pointerleave` will come.
    if (!untrack(toasts).length) paused = held.pointer = held.focus = false;
  };
  const start = (id: string) => {
    const timer = timers.get(id);
    if (!timer || paused || !Number.isFinite(timer.left)) return;
    timer.since = Date.now();
    timer.handle = setTimeout(() => remove(id), timer.left);
  };

  /** Holds every timer: while the user reads or reaches for a toast. */
  const pause = () => {
    if (paused) return;
    paused = true;
    for (const timer of timers.values()) {
      clearTimeout(timer.handle);
      if (timer.since) timer.left -= Date.now() - timer.since;
    }
  };
  const resume = () => {
    if (!paused) return;
    paused = false;
    for (const id of timers.keys()) start(id);
  };
  const hold = (by: keyof typeof held, on: boolean) => {
    held[by] = on;
    if (held.pointer || held.focus) pause();
    else resume();
  };
  /** Removes a toast; focus inside it moves to the region instead of being lost. */
  const dismiss = (id: string, from: Element) => {
    const item = from.closest('li');
    if (item?.contains(document.activeElement)) item.closest<HTMLElement>('[role="region"]')?.focus();
    remove(id);
  };
  return {
    toasts,
    add(toast: Omit<ToastData, 'id' | 'duration'> & { duration?: number | undefined }): string {
      const id = `toast-${++count}`;
      const duration = toast.duration ?? options.duration ?? 5000;
      const next = [...untrack(toasts), { ...toast, id, duration }];
      for (const old of next.slice(0, -(options.max ?? 5))) {
        clearTimeout(timers.get(old.id)?.handle);
        timers.delete(old.id);
      }
      setToasts(next.slice(-(options.max ?? 5)));
      timers.set(id, { left: duration, since: 0 });
      start(id);
      return id;
    },
    remove,
    pause,
    resume,
    /** The region. Give it a name with `aria-label`. */
    getViewportProps() {
      return { role: 'region' as const, tabindex: -1, 'data-bs-live': '' };
    },
    /** The `ol` in the region. Draw it before any toast, so that screen readers hear the first one. */
    getListProps() {
      return {
        'aria-live': 'polite' as const,
        onPointerEnter: () => hold('pointer', true),
        onPointerLeave: () => hold('pointer', false),
        onFocusIn: () => hold('focus', true),
        onFocusOut: (event: FocusEvent) => {
          const list = event.currentTarget as Element;
          if (!list.contains(event.relatedTarget as Node | null)) hold('focus', false);
        },
      };
    },
    /** One `li` in the list. */
    getToastProps(toast: () => ToastData) {
      return {
        // The alert inside says it; the list around it must not say it again.
        get 'aria-live'() {
          return toast().urgent ? ('off' as const) : undefined;
        },
        tabindex: 0,
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key === 'Escape') dismiss(untrack(toast).id, event.target as Element);
        },
      };
    },
    /** What is around the content of a toast. The item stays one of the list, and the layout is left to it. */
    getMessageProps(toast: () => ToastData) {
      return {
        get role() {
          return toast().urgent ? ('alert' as const) : undefined;
        },
        style: 'display:contents;',
      };
    },
    getCloseProps(toast: () => ToastData) {
      return { onClick: (event: Event) => dismiss(untrack(toast).id, event.currentTarget as Element) };
    },
  };
}
