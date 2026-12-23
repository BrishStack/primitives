import { createContext, type Renderable, splitProps, untrack, useContext } from '@brishstack/js';
import { rtlOf } from '../internal/direction.js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { type ColorPickerApi, type ColorPickerOptions, createColorPicker } from './create-color-picker.js';

const ColorContext = createContext<ColorPickerApi | undefined>(undefined);

function useColor(): ColorPickerApi {
  const color = useContext(ColorContext);
  if (!color) throw new Error('@brishstack/primitives: a ColorPicker part must be used inside <ColorPicker.Root>.');
  return color;
}

export type ColorPickerRootProps = PartProps<'div'> &
  Omit<ColorPickerOptions, 'value'> & {
    value?: string | undefined;
    /** Submits the hex value with the form. */
    name?: string | undefined;
  };

function Root(props: ColorPickerRootProps): Renderable {
  const [own, rest] = splitProps(props, ['value', 'defaultValue', 'onValueChange', 'name', 'children']);
  const color = createColorPicker({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
  });
  return (
    <ColorContext.Provider value={color}>
      <Polymorphic tag="div" {...rest}>
        {own.children}
        {own.name !== undefined && <input type="hidden" name={own.name} prop:value={color.value()} />}
      </Polymorphic>
    </ColorContext.Provider>
  );
}

/** Dragging on a box: reports the pointer as a share of its width and height. */
function drag(move: (x: number, y: number) => void) {
  let dragging = false;
  const at = (event: PointerEvent) => {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = (event.clientX - box.left) / box.width;
    const rtl = rtlOf(event.currentTarget as HTMLElement) === 'rtl';
    move(rtl ? 1 - x : x, (event.clientY - box.top) / box.height);
  };
  return {
    down(event: PointerEvent) {
      if (event.button !== 0) return;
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
    move(event: PointerEvent) {
      if (dragging) at(event);
    },
    up() {
      dragging = false;
    },
  };
}

type SliderProps = PartProps<'div'> & {
  onKey: (event: KeyboardEvent, forth: 1 | -1) => boolean;
  onPoint: (x: number, y: number) => void;
};

function Slider(props: SliderProps): Renderable {
  const [own, rest] = splitProps(props, [
    'onKey',
    'onPoint',
    'onKeyDown',
    'onPointerDown',
    'onPointerMove',
    'onPointerUp',
  ]);
  const pointer = drag((x, y) => own.onPoint(x, y));
  const compose = (user: unknown, mine: (event: never) => void) =>
    composeHandlers(user as ((event: Event) => void) | undefined, mine as (event: Event) => void);
  return (
    <Polymorphic
      tag="div"
      role="slider"
      tabindex={0}
      {...rest}
      onKeyDown={compose(own.onKeyDown, (event: KeyboardEvent) => {
        const forth = rtlOf(event.currentTarget as HTMLElement) === 'rtl' ? -1 : 1;
        if (own.onKey(event, forth)) event.preventDefault();
      })}
      onPointerDown={compose(own.onPointerDown, pointer.down)}
      onPointerMove={compose(own.onPointerMove, pointer.move)}
      onPointerUp={compose(own.onPointerUp, pointer.up)}
    />
  );
}

/**
 * The square of saturation (across) and brightness (up). Size and paint it with CSS; `--bs-color-hue`,
 * `--bs-color-x` and `--bs-color-y` carry the hue and the thumb's place. Name it with `aria-label`.
 */
function Area(props: PartProps<'div'>): Renderable {
  const color = useColor();
  const percent = (n: number) => `${Math.round(n)}%`;
  const [own, rest] = splitProps(props, ['style']);
  return (
    <Slider
      {...rest}
      style={`--bs-color-hue:${color.hsv().h};--bs-color-x:${percent(color.hsv().s)};--bs-color-y:${percent(100 - color.hsv().v)};touch-action:none;${typeof own.style === 'string' ? own.style : ''}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(color.hsv().s)}
      aria-valuetext={`${percent(color.hsv().s)}, ${percent(color.hsv().v)}`}
      onPoint={(x, y) => color.set({ s: x * 100, v: 100 - y * 100 })}
      onKey={(event, forth) => {
        const { s, v } = untrack(color.hsv);
        const step = event.shiftKey ? 10 : 1;
        if (event.key === 'ArrowRight') color.set({ s: Math.round(s) + step * forth });
        else if (event.key === 'ArrowLeft') color.set({ s: Math.round(s) - step * forth });
        else if (event.key === 'ArrowUp') color.set({ v: Math.round(v) + step });
        else if (event.key === 'ArrowDown') color.set({ v: Math.round(v) - step });
        else if (event.key === 'PageUp') color.set({ v: Math.round(v) + 10 });
        else if (event.key === 'PageDown') color.set({ v: Math.round(v) - 10 });
        else if (event.key === 'Home') color.set({ s: 0 });
        else if (event.key === 'End') color.set({ s: 100 });
        else return false;
        return true;
      }}
    />
  );
}

/** The strip of hues. `--bs-color-x` carries the thumb's place. Name it with `aria-label`. */
function Hue(props: PartProps<'div'>): Renderable {
  const color = useColor();
  const [own, rest] = splitProps(props, ['style']);
  return (
    <Slider
      {...rest}
      style={`--bs-color-x:${color.hsv().h / 3.6}%;touch-action:none;${typeof own.style === 'string' ? own.style : ''}`}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(color.hsv().h)}
      onPoint={(x) => color.set({ h: x * 360 })}
      onKey={(event, forth) => {
        const h = Math.round(untrack(color.hsv).h);
        const step = event.shiftKey || event.key.startsWith('Page') ? 10 : 1;
        if (event.key === 'ArrowRight') color.set({ h: h + step * forth });
        else if (event.key === 'ArrowLeft') color.set({ h: h - step * forth });
        else if (event.key === 'ArrowUp' || event.key === 'PageUp') color.set({ h: h + step });
        else if (event.key === 'ArrowDown' || event.key === 'PageDown') color.set({ h: h - step });
        else if (event.key === 'Home') color.set({ h: 0 });
        else if (event.key === 'End') color.set({ h: 360 });
        else return false;
        return true;
      }}
    />
  );
}

/** The hex value, editable. Name it with `aria-label`. */
function Input(props: PartProps<'input'>): Renderable {
  const color = useColor();
  const [own, rest] = splitProps(props, ['onChange']);
  return (
    <Polymorphic
      tag="input"
      type="text"
      spellcheck="false"
      autocomplete="off"
      {...rest}
      data-value={color.value()}
      prop:value={color.value()}
      onChange={composeHandlers(own.onChange as ((event: Event) => void) | undefined, (event: Event) => {
        const el = event.currentTarget as HTMLInputElement;
        color.setHex(el.value);
        el.value = untrack(color.value);
      })}
    />
  );
}

/** A patch of the chosen colour. */
function Swatch(props: PartProps<'span'>): Renderable {
  const color = useColor();
  const [own, rest] = splitProps(props, ['style']);
  return (
    <Polymorphic
      tag="span"
      {...rest}
      data-value={color.value()}
      style={`background-color:${color.value()};${typeof own.style === 'string' ? own.style : ''}`}
    />
  );
}

/** A colour picker. */
export const ColorPicker = { Root, Area, Hue, Input, Swatch };
