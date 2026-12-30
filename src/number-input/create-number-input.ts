import { onCleanup, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface NumberInputOptions {
  /** The value when the parent owns it. `null` is empty. */
  value?: (() => number | null | undefined) | undefined;
  defaultValue?: number | null | undefined;
  onValueChange?: ((value: number | null) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  disabled?: boolean | undefined;
  /** For the digits and separators. Default: the runtime's. */
  locale?: string | undefined;
}

export type NumberInputApi = ReturnType<typeof createNumberInput>;

/**
 * A number typed or stepped: arrows step, PageUp and PageDown step ten times, Home and End go to the
 * bounds. Typed text is read on blur and on Enter.
 */
export function createNumberInput(options: NumberInputOptions = {}) {
  const [value, setValue] = createControllable<number | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  const [draft, setDraft] = signal<string | undefined>(undefined);
  const step = () => (options.step !== undefined && options.step > 0 ? options.step : 1);
  const formatter = () => new Intl.NumberFormat(options.locale, { maximumFractionDigits: 20 });
  const format = (n: number) => formatter().format(n);
  const parse = (text: string): number | null => {
    const parts = formatter().formatToParts(-12345.6);
    const group = parts.find((p) => p.type === 'group')?.value;
    const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
    const digits = new Intl.NumberFormat(options.locale, { useGrouping: false }).format(9876543210);
    let plain = '';
    for (const char of text.trim()) {
      const at = digits.indexOf(char);
      if (at >= 0) plain += String(9 - at);
      else if (char === decimal) plain += '.';
      else if (char === group || /\s/.test(char)) continue;
      else if (char === '−') plain += '-';
      else plain += char;
    }
    const n = plain === '' ? Number.NaN : Number(plain);
    return Number.isFinite(n) ? n : null;
  };
  const clamp = (n: number) => Math.min(Math.max(n, options.min ?? -Infinity), options.max ?? Infinity);
  /** Adding steps in binary leaves 0.30000000000000004: round to the step's decimals. */
  const tidy = (n: number) => Number(n.toFixed(Math.max(String(step()).split('.')[1]?.length ?? 0, 10)));
  const set = (n: number | null) => {
    setDraft(undefined);
    setValue(n === null ? null : clamp(n));
  };
  const commit = () => {
    const text = untrack(draft);
    if (text !== undefined) set(parse(text));
  };
  const stepBy = (steps: number) => {
    const text = untrack(draft);
    const current = text !== undefined ? parse(text) : untrack(value);
    set(tidy((current ?? options.min ?? 0) + (current === null ? 0 : steps * step())));
  };
  const atBound = (direction: 1 | -1) => {
    const current = value();
    const bound = direction > 0 ? options.max : options.min;
    return current !== null && bound !== undefined && (direction > 0 ? current >= bound : current <= bound);
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const release = () => clearTimeout(timer);
  onCleanup(release);
  /** Steps once now, then repeatedly while the button is held. */
  const hold = (direction: 1 | -1) => {
    stepBy(direction);
    const again = (delay: number) => {
      timer = setTimeout(() => {
        if (untrack(() => atBound(direction))) return;
        stepBy(direction);
        again(60);
      }, delay);
    };
    again(400);
  };

  const getStepProps = (direction: 1 | -1) => ({
    tabindex: -1,
    get disabled() {
      return options.disabled || atBound(direction);
    },
    onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return;
      event.preventDefault();
      hold(direction);
    },
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
    // A keyboard or assistive-technology click: the pointer's already stepped on the way down.
    onClick(event: MouseEvent) {
      if (event.detail === 0) stepBy(direction);
    },
  });

  return {
    value,
    setValue: set,
    parse,
    format,
    getInputProps() {
      return {
        type: 'text',
        role: 'spinbutton' as const,
        inputmode: 'decimal' as const,
        autocomplete: 'off',
        get 'aria-valuemin'() {
          return options.min;
        },
        get 'aria-valuemax'() {
          return options.max;
        },
        get 'aria-valuenow'() {
          return value() ?? undefined;
        },
        get 'prop:value'() {
          const current = value();
          return draft() ?? (current === null ? '' : format(current));
        },
        get disabled() {
          return options.disabled;
        },
        onInput: (event: Event) => setDraft((event.target as HTMLInputElement).value),
        onBlur: commit,
        onKeyDown(event: KeyboardEvent) {
          const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
          if (event.key === 'Enter') commit();
          else if (event.key in steps) stepBy(steps[event.key]!);
          else if (event.key === 'Home' && options.min !== undefined) set(options.min);
          else if (event.key === 'End' && options.max !== undefined) set(options.max);
          else return;
          if (event.key !== 'Enter') event.preventDefault();
        },
      };
    },
    getIncrementProps: () => getStepProps(1),
    getDecrementProps: () => getStepProps(-1),
  };
}
