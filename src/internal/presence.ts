import { effect, onCleanup, signal } from '@brishstack/signals';

export interface PresenceApi {
  /** Whether the element should be in the page: true until its exit animation has ended. */
  mounted: () => boolean;
  /** `'open'` while present, `'closed'` from the moment it stops being present. For `data-state`. */
  state: () => 'open' | 'closed';
  /** Give this to the element, so its animations can be watched. */
  ref: (el: Element | undefined) => void;
}

/**
 * Keeps an element mounted after `present()` turns false until its CSS animation or transition has
 * ended, so an exit can be animated with `[data-state="closed"] { animation: ... }`. With no
 * animation, the element goes at once. An animation that repeats forever is not waited for.
 */
export function createPresence(present: () => boolean): PresenceApi {
  const [mounted, setMounted] = signal(present());
  let element: Element | undefined;

  // A user effect runs after the render effects, so `data-state` has already changed when it looks.
  effect(() => {
    if (present()) {
      setMounted(true);
      return;
    }
    let cancelled = false;
    onCleanup(() => {
      cancelled = true;
    });
    if (!element) {
      setMounted(false);
      return;
    }
    // Reading a style makes the browser apply the new `data-state`, so its animation exists to be found.
    void getComputedStyle(element).animationName;
    const running = (element.getAnimations?.() ?? []).filter(
      (animation) => animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
    );
    if (running.length === 0) {
      setMounted(false);
      return;
    }
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (!cancelled) setMounted(false);
    });
  });

  return {
    mounted,
    state: () => (present() ? 'open' : 'closed'),
    ref: (el) => {
      element = el;
    },
  };
}
