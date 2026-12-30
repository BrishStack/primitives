import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';

export interface SliderOptions {
  /** One number for each thumb. */
  value?: (() => number[] | undefined) | undefined;
  defaultValue?: number[] | undefined;
  /** As the value changes, while dragging too. */
  onValueChange?: ((value: number[]) => void) | undefined;
  /** When a drag ends or a key sets the value. */
  onValueCommit?: ((value: number[]) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  disabled?: boolean | undefined;
}

export type SliderApi = ReturnType<typeof createSlider>;

const sameValues = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * One or more thumbs on a line. Arrows step, PageUp and PageDown step ten times, Home and End go to
 * the ends, and a press on the track moves the nearest thumb, which then follows the pointer. Thumbs
 * do not pass each other.
 */
export function createSlider(options: SliderOptions = {}) {
  const min = () => options.min ?? 0;
  const max = () => options.max ?? 100;
  const step = () => (options.step !== undefined && options.step > 0 ? options.step : 1);
  const [values, setValues] = createControllable<number[]>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? [min()],
    onChange: (next) => options.onValueChange?.(next),
  });
  const vertical = () => options.orientation === 'vertical';

  /** `value` on the step grid, and between the neighbours of thumb `index`. */
  const snap = (index: number, value: number) => {
    const stepped = Math.round((value - min()) / step()) * step() + min();
    const precision = String(step()).split('.')[1]?.length ?? 0;
    const current = untrack(values);
    const low = index > 0 ? current[index - 1]! : min();
    const high = index < current.length - 1 ? current[index + 1]! : max();
    return Number(Math.min(Math.max(stepped, low), high).toFixed(precision));
  };
  const setAt = (index: number, value: number) => {
    const next = [...untrack(values)];
    next[index] = snap(index, value);
    if (!sameValues(next, untrack(values))) setValues(next);
    return next;
  };
  const percent = (value: number) => ((value - min()) / (max() - min())) * 100;

  let dragging: number | undefined;
  /** The value under the pointer, along the track of `el`. */
  const valueAt = (el: Element, event: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const along = vertical()
      ? (rect.bottom - event.clientY) / rect.height
      : rtl
        ? (rect.right - event.clientX) / rect.width
        : (event.clientX - rect.left) / rect.width;
    return min() + Math.min(Math.max(along, 0), 1) * (max() - min());
  };

  const release = () => {
    if (dragging === undefined) return;
    dragging = undefined;
    options.onValueCommit?.(untrack(values));
  };

  return {
    values,
    percent,
    getRootProps() {
      return {
        get 'data-orientation'() {
          return vertical() ? 'vertical' : 'horizontal';
        },
        get 'data-disabled'() {
          return options.disabled ? '' : undefined;
        },
        onPointerDown(event: PointerEvent) {
          if (options.disabled || event.button !== 0) return;
          const root = event.currentTarget as HTMLElement;
          // A press on the slider's own label or number is not a press on the line.
          if ((event.target as Element).closest?.('label, output')) return;
          const at = valueAt(root.querySelector('[data-bs-track]') ?? root, event);
          const current = untrack(values);
          // The nearest thumb; of two on one spot, the one that can move toward the press.
          dragging = current.reduce((best, value, i) => {
            const distance = Math.abs(value - at) - Math.abs(current[best]! - at);
            return distance < 0 || (distance === 0 && at > value) ? i : best;
          }, 0);
          try {
            root.setPointerCapture(event.pointerId);
          } catch {
            // No such pointer (a synthetic event): the drag still follows events on the root.
          }
          event.preventDefault();
          root.querySelectorAll<HTMLElement>('[role="slider"]')[dragging]?.focus({ preventScroll: true });
          setAt(dragging, at);
        },
        onPointerMove(event: PointerEvent) {
          if (dragging !== undefined) {
            const root = event.currentTarget as Element;
            setAt(dragging, valueAt(root.querySelector('[data-bs-track]') ?? root, event));
          }
        },
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: release,
      };
    },
    getTrackProps() {
      return { 'data-bs-track': '' };
    },
    getRangeProps() {
      const bounds = () => {
        const current = values();
        const low = current.length > 1 ? percent(current[0]!) : 0;
        return [low, percent(current[current.length - 1]!) - low] as const;
      };
      return {
        get style() {
          const [start, size] = bounds();
          return vertical()
            ? `position:absolute;bottom:${start}%;height:${size}%;`
            : `position:absolute;inset-inline-start:${start}%;width:${size}%;`;
        },
      };
    },
    getThumbProps(index: number) {
      const value = () => values()[index] ?? min();
      return {
        role: 'slider' as const,
        get 'aria-valuemin'() {
          return index > 0 ? values()[index - 1] : min();
        },
        get 'aria-valuemax'() {
          return index < values().length - 1 ? values()[index + 1] : max();
        },
        get 'aria-valuenow'() {
          return value();
        },
        get 'aria-orientation'() {
          return vertical() ? ('vertical' as const) : ('horizontal' as const);
        },
        get 'aria-disabled'() {
          return options.disabled ? ('true' as const) : undefined;
        },
        get tabindex() {
          return options.disabled ? -1 : 0;
        },
        get style() {
          return vertical()
            ? `position:absolute;bottom:${percent(value())}%;`
            : `position:absolute;inset-inline-start:${percent(value())}%;`;
        },
        onKeyDown(event: KeyboardEvent) {
          if (options.disabled) return;
          const rtl = !vertical() && getComputedStyle(event.currentTarget as Element).direction === 'rtl';
          const big = step() * 10;
          const moves: Record<string, number> = {
            ArrowRight: rtl ? -step() : step(),
            ArrowLeft: rtl ? step() : -step(),
            ArrowUp: step(),
            ArrowDown: -step(),
            PageUp: big,
            PageDown: -big,
          };
          const at = untrack(value);
          let next: number;
          if (event.key === 'Home') next = min();
          else if (event.key === 'End') next = max();
          else if (event.key in moves) next = at + moves[event.key]!;
          else return;
          event.preventDefault();
          // Apart, as `?.` would leave out the step too.
          const set = setAt(index, next);
          options.onValueCommit?.(set);
        },
      };
    },
  };
}
