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

export type Toaster = ReturnType<typeof createToaster>;

/** The list of toasts. Create one for the application, and call `add` from anywhere. */
export function createToaster(options: ToasterOptions = {}) {
  const [toasts, setToasts] = signal<ToastData[]>([]);
  const timers = new Map<string, { handle?: ReturnType<typeof setTimeout>; left: number; since: number }>();
  let count = 0;
  let paused = false;

  const remove = (id: string) => {
    clearTimeout(timers.get(id)?.handle);
    timers.delete(id);
    setToasts(untrack(toasts).filter((t) => t.id !== id));
    // With nothing left there is nothing to hover, and no `pointerleave` will come.
    if (!untrack(toasts).length) paused = false;
  };
  const start = (id: string) => {
    const timer = timers.get(id);
    if (!timer || paused || !Number.isFinite(timer.left)) return;
    timer.since = Date.now();
    timer.handle = setTimeout(() => remove(id), timer.left);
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
    /** Holds every timer: while the user reads or reaches for a toast. */
    pause() {
      if (paused) return;
      paused = true;
      for (const timer of timers.values()) {
        clearTimeout(timer.handle);
        if (timer.since) timer.left -= Date.now() - timer.since;
      }
    },
    resume() {
      if (!paused) return;
      paused = false;
      for (const id of timers.keys()) start(id);
    },
  };
}
