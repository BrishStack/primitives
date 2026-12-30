import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';
import { type Hsv, hexToHsv, hsvToHex, normalizeHex } from './color.js';

export interface ColorPickerOptions {
  /** `#rrggbb`. */
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
}

export type ColorPickerApi = ReturnType<typeof createColorPicker>;

/** A colour as hex for the outside, and as hue, saturation and brightness for the controls. */
export function createColorPicker(options: ColorPickerOptions = {}) {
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
  return {
    value,
    hsv,
    set(part: Partial<Hsv>) {
      const next = { ...untrack(hsv), ...part };
      next.h = Math.min(Math.max(next.h, 0), 360);
      next.s = Math.min(Math.max(next.s, 0), 100);
      next.v = Math.min(Math.max(next.v, 0), 100);
      setHsv(next);
      const hex = hsvToHex(next);
      if (hex === untrack(value)) return;
      setValue(hex);
      sync();
    },
    /** False, and nothing changes, if the text is not a hex colour. */
    setHex(text: string) {
      const hex = normalizeHex(text);
      if (hex) setValue(hex);
      return Boolean(hex);
    },
  };
}
