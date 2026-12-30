import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { rtlOf } from '../../internal/direction.js';
import { withData } from '../../internal/with-data.js';
import { type Hsv, hexToHsv, hsvToHex, normalizeHex } from './color.js';

export interface ColorPickerOptions {
  /** `#rrggbb`. */
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Whether it stands still: no key, pointer or typing changes it, and a form does not get it. */
  disabled?: boolean | undefined;
}

export type ColorPickerApi = ReturnType<typeof createColorPicker>;

/** A slider that is also dragged: `point` gets the pointer as a share of the width and height, `press` each key. */
function sliderProps<P extends object>(
  props: P,
  isOff: () => boolean,
  point: (x: number, y: number) => void,
  press: (event: KeyboardEvent, forth: 1 | -1) => boolean,
) {
  let dragging = false;
  const at = (event: PointerEvent) => {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = (event.clientX - box.left) / box.width;
    const rtl = rtlOf(event.currentTarget as HTMLElement) === 'rtl';
    point(rtl ? 1 - x : x, (event.clientY - box.top) / box.height);
  };
  return withData(
    {
      role: 'slider' as const,
      get tabindex() {
        return isOff() ? -1 : 0;
      },
      get 'aria-disabled'() {
        return isOff() ? ('true' as const) : undefined;
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (isOff()) return;
        if (press(event, rtlOf(event.currentTarget as HTMLElement) === 'rtl' ? -1 : 1)) event.preventDefault();
      },
      onPointerDown: (event: PointerEvent) => {
        if (isOff() || event.button !== 0) return;
        dragging = true;
        const el = event.currentTarget as HTMLElement;
        try {
          el.setPointerCapture(event.pointerId);
        } catch {
          // A synthetic pointer: moves still arrive on the element.
        }
        event.preventDefault();
        el.focus();
        at(event);
      },
      onPointerMove: (event: PointerEvent) => {
        // Disabled on the way, it lets go.
        if (isOff()) dragging = false;
        if (dragging) at(event);
      },
      onPointerUp: () => {
        dragging = false;
      },
    },
    props,
  );
}

/** A colour as hex for the outside, and as hue, saturation and brightness for the controls. */
export function createColorPicker(options: ColorPickerOptions = {}) {
  const isOff = () => Boolean(options.disabled);
  const [value, setValue] = createControllable({
    value: () => {
      const given = options.value?.();
      return given === undefined ? undefined : (normalizeHex(given) ?? '#000000');
    },
    defaultValue: normalizeHex(options.defaultValue ?? '') ?? '#000000',
    onChange: (next) => options.onValueChange?.(next),
  });
  // Kept beside the hex, because grey and black have no hue of their own to read back.
  const [hsv, setHsv] = signal<Hsv>(untrack(() => hexToHsv(value()) as Hsv));
  const sync = () => {
    const hex = untrack(value);
    if (hsvToHex(untrack(hsv)) !== hex) setHsv(hexToHsv(hex) as Hsv);
  };
  effect(() => {
    value();
    sync();
  });
  const set = (part: Partial<Hsv>) => {
    const next = { ...untrack(hsv), ...part };
    next.h = Math.min(Math.max(next.h, 0), 360);
    next.s = Math.min(Math.max(next.s, 0), 100);
    next.v = Math.min(Math.max(next.v, 0), 100);
    setHsv(next);
    const hex = hsvToHex(next);
    if (hex === untrack(value)) return;
    setValue(hex);
    sync();
  };
  /** False, and nothing changes, if the text is not a hex colour. */
  const setHex = (text: string) => {
    const hex = normalizeHex(text);
    if (hex) setValue(hex);
    return Boolean(hex);
  };
  const percent = (n: number) => `${Math.round(n)}%`;
  // What is in the field while it is typed.
  const [draft, setDraft] = signal<string | undefined>(undefined);
  return {
    value,
    hsv,
    set,
    setHex,
    /** The square of saturation (across) and brightness (up). */
    getAreaProps() {
      return sliderProps(
        {
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          get 'aria-valuenow'() {
            return Math.round(hsv().s);
          },
          get 'aria-valuetext'() {
            return `${percent(hsv().s)}, ${percent(hsv().v)}`;
          },
          get style() {
            const { h, s, v } = hsv();
            return `--bs-color-hue:${h};--bs-color-x:${percent(s)};--bs-color-y:${percent(100 - v)};touch-action:none;`;
          },
        },
        isOff,
        (x, y) => set({ s: x * 100, v: 100 - y * 100 }),
        (event, forth) => {
          const { s, v } = untrack(hsv);
          const step = event.shiftKey ? 10 : 1;
          if (event.key === 'ArrowRight') set({ s: Math.round(s) + step * forth });
          else if (event.key === 'ArrowLeft') set({ s: Math.round(s) - step * forth });
          else if (event.key === 'ArrowUp') set({ v: Math.round(v) + step });
          else if (event.key === 'ArrowDown') set({ v: Math.round(v) - step });
          else if (event.key === 'PageUp') set({ v: Math.round(v) + 10 });
          else if (event.key === 'PageDown') set({ v: Math.round(v) - 10 });
          else if (event.key === 'Home') set({ s: 0 });
          else if (event.key === 'End') set({ s: 100 });
          else return false;
          return true;
        },
      );
    },
    /** The strip of hues. */
    getHueProps() {
      return sliderProps(
        {
          'aria-valuemin': 0,
          'aria-valuemax': 360,
          get 'aria-valuenow'() {
            return Math.round(hsv().h);
          },
          get style() {
            return `--bs-color-x:${hsv().h / 3.6}%;touch-action:none;`;
          },
        },
        isOff,
        (x) => set({ h: x * 360 }),
        (event, forth) => {
          const h = Math.round(untrack(hsv).h);
          const step = event.shiftKey || event.key.startsWith('Page') ? 10 : 1;
          if (event.key === 'ArrowRight') set({ h: h + step * forth });
          else if (event.key === 'ArrowLeft') set({ h: h - step * forth });
          else if (event.key === 'ArrowUp' || event.key === 'PageUp') set({ h: h + step });
          else if (event.key === 'ArrowDown' || event.key === 'PageDown') set({ h: h - step });
          else if (event.key === 'Home') set({ h: 0 });
          else if (event.key === 'End') set({ h: 360 });
          else return false;
          return true;
        },
      );
    },
    /** The hex value, editable. `onChange` is for the browser's `change`: when typing is done. */
    getInputProps() {
      return {
        type: 'text',
        spellcheck: 'false' as const,
        autocomplete: 'off',
        get disabled() {
          return isOff() || undefined;
        },
        get 'data-value'() {
          return value();
        },
        get value() {
          return draft() ?? value();
        },
        onInput: (event: Event) => setDraft((event.currentTarget as HTMLInputElement).value),
        onChange: (event: Event) => {
          setHex((event.currentTarget as HTMLInputElement).value);
          setDraft(undefined);
        },
      };
    },
    /** A patch of the chosen colour. */
    getSwatchProps() {
      return {
        get 'data-value'() {
          return value();
        },
        get style() {
          return `background-color:${value()};`;
        },
      };
    },
  };
}
