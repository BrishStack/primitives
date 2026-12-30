import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Carousel } from '../src/libraries/brishstack/carousel/index.js';
import { ColorPicker, hexToHsv, hsvToHex } from '../src/libraries/brishstack/color-picker/index.js';
import { Command } from '../src/libraries/brishstack/command/index.js';
import { createVirtualizer, VirtualList } from '../src/libraries/brishstack/virtual-list/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const key = (el: Element, name: string, more: KeyboardEventInit = {}) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
const enter = (el: HTMLInputElement, value: string) => {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
const tick = () => new Promise((resolve) => setTimeout(resolve));

test('hex and HSV convert both ways', () => {
  expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 100, v: 100 });
  expect(hexToHsv('#0f0')).toEqual({ h: 120, s: 100, v: 100 });
  expect(hexToHsv('000000')).toEqual({ h: 0, s: 0, v: 0 });
  expect(hexToHsv('red')).toBeUndefined();
  for (const hex of ['#336699', '#ffffff', '#123456', '#abcdef']) {
    expect(hsvToHex(hexToHsv(hex) as never)).toBe(hex);
  }
});

const Picker = (props: Record<string, unknown>) => (
  <ColorPicker.Root {...props}>
    <ColorPicker.Area aria-label="Shade" />
    <ColorPicker.Hue aria-label="Hue" />
    <ColorPicker.Input aria-label="Hex" />
    <ColorPicker.Swatch />
  </ColorPicker.Root>
);

test('a colour picker changes hue and shade from the keyboard, keeping hue through grey', () => {
  const onValueChange = vi.fn();
  mount(() => <Picker defaultValue="#ff0000" onValueChange={onValueChange} name="colour" />);
  const [area, hue] = all('[role="slider"]') as [HTMLElement, HTMLElement];
  key(hue, 'End');
  expect(hue.getAttribute('aria-valuenow')).toBe('360');
  key(hue, 'Home');
  for (let i = 0; i < 12; i++) key(hue, 'ArrowRight', { shiftKey: true });
  expect(onValueChange).toHaveBeenLastCalledWith('#00ff00');
  key(area, 'Home');
  expect(onValueChange).toHaveBeenLastCalledWith('#ffffff');
  expect(hue.getAttribute('aria-valuenow')).toBe('120');
  key(area, 'End');
  expect(onValueChange).toHaveBeenLastCalledWith('#00ff00');
  key(area, 'PageDown');
  key(area, 'ArrowLeft');
  expect(area.getAttribute('aria-valuetext')).toBe('99%, 90%');
  expect(($('input[type="hidden"]') as HTMLInputElement).value).toBe(
    $('input[aria-label="Hex"]').getAttribute('data-value'),
  );
});

test('a disabled colour picker does not change, not even while it is dragged, and is not in the form', () => {
  const onValueChange = vi.fn();
  const [off, setOff] = signal(false);
  mount(() => <Picker defaultValue="#ff0000" onValueChange={onValueChange} name="colour" disabled={off()} />);
  const [area, hue] = all('[role="slider"]') as [HTMLElement, HTMLElement];
  hue.getBoundingClientRect = () => new DOMRect(0, 0, 100, 10);
  const point = (type: string, clientX: number) =>
    hue.dispatchEvent(new PointerEvent(type, { clientX, button: 0, bubbles: true, cancelable: true }));
  point('pointerdown', 50);
  expect(onValueChange).toHaveBeenCalledTimes(1);
  setOff(true);
  point('pointermove', 80);
  point('pointerup', 80);
  point('pointerdown', 20);
  for (const el of [area, hue]) {
    key(el, 'End');
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.tabIndex).toBe(-1);
  }
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(($('input[aria-label="Hex"]') as HTMLInputElement).disabled).toBe(true);
  expect(($('input[type="hidden"]') as HTMLInputElement).disabled).toBe(true);
  setOff(false);
  // The drag from before is over.
  point('pointermove', 80);
  expect(onValueChange).toHaveBeenCalledTimes(1);
  key(hue, 'End');
  expect(onValueChange).toHaveBeenCalledTimes(2);
});

test('the hex box accepts a colour and restores a bad one', () => {
  const [value, setValue] = signal('#336699');
  mount(() => <Picker value={value()} onValueChange={setValue} />);
  const input = $('input[aria-label="Hex"]') as HTMLInputElement;
  expect(input.value).toBe('#336699');
  enter(input, '#ABC');
  input.dispatchEvent(new Event('change', { bubbles: true }));
  expect(value()).toBe('#aabbcc');
  enter(input, 'zzz');
  input.dispatchEvent(new Event('change', { bubbles: true }));
  expect(input.value).toBe('#aabbcc');
  setValue('#000000');
  expect(input.value).toBe('#000000');
});

const Palette = (props: { onSelect: (v: string) => void }) => (
  <Command.Root label="Commands">
    <Command.Input />
    <Command.List>
      <Command.Group heading="File">
        <Command.Item value="new" onSelect={props.onSelect}>
          New file
        </Command.Item>
        <Command.Item value="open" keywords={['load']} onSelect={props.onSelect}>
          Open
        </Command.Item>
      </Command.Group>
      <Command.Group heading="Help">
        <Command.Item value="about" onSelect={props.onSelect}>
          About
        </Command.Item>
        <Command.Item value="soon" disabled onSelect={props.onSelect}>
          Soon
        </Command.Item>
      </Command.Group>
    </Command.List>
    <Command.Empty>Nothing</Command.Empty>
  </Command.Root>
);

test('a command list filters as you type, with the highlight and Enter', async () => {
  const onSelect = vi.fn();
  mount(() => <Palette onSelect={onSelect} />);
  await tick();
  const input = $('input') as HTMLInputElement;
  const shown = () => all('[role="option"]:not([hidden])').map((o) => o.textContent);
  const active = () => document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;
  expect(input.getAttribute('role')).toBe('combobox');
  expect($('[role="listbox"]').getAttribute('aria-label')).toBe('Commands');
  expect(active()).toBe('New file');
  key(input, 'ArrowDown');
  expect(active()).toBe('Open');
  key(input, 'ArrowDown');
  key(input, 'ArrowDown');
  expect(active()).toBe('About');
  key(input, 'ArrowUp');
  expect(active()).toBe('Open');
  enter(input, 'load');
  expect(shown()).toEqual(['Open']);
  expect(active()).toBe('Open');
  expect(all('[role="group"]:not([hidden])')).toHaveLength(1);
  key(input, 'Enter');
  expect(onSelect).toHaveBeenLastCalledWith('open');
  enter(input, 'zzz');
  expect(shown()).toEqual([]);
  expect(host.textContent).toContain('Nothing');
  expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  enter(input, '');
  expect(shown()).toHaveLength(4);
  expect(host.textContent).not.toContain('Nothing');
  all('[role="option"]')[2]?.click();
  expect(onSelect).toHaveBeenLastCalledWith('about');
  all('[role="option"]')[3]?.click();
  expect(onSelect).toHaveBeenCalledTimes(2);
});

test('a virtualizer renders only what shows', () => {
  const api = createVirtualizer({ count: () => 1000, itemSize: 20, height: () => 100, overscan: 2 });
  expect(api.totalSize()).toBe(20_000);
  expect(api.range()).toEqual([0, 7]);
  api.setOffset(200);
  expect(api.range()).toEqual([8, 17]);
  api.setOffset(19_900);
  expect(api.range()).toEqual([993, 1000]);
  const uneven = createVirtualizer({ count: () => 4, itemSize: (i) => (i + 1) * 10, height: () => 30, overscan: 0 });
  expect([uneven.totalSize(), uneven.start(3)]).toEqual([100, 60]);
  uneven.setOffset(30);
  expect(uneven.range()).toEqual([2, 3]);
});

test('a virtual list keeps a small DOM with the right positions', () => {
  mount(() => (
    <VirtualList count={1000} itemSize={20} height={100} aria-label="Rows">
      {(index) => `Row ${index}`}
    </VirtualList>
  ));
  const list = $('[role="list"]');
  const items = () => all('[role="listitem"]');
  expect(items().length).toBeLessThan(20);
  expect(items()[0]?.getAttribute('aria-posinset')).toBe('1');
  expect(items()[0]?.getAttribute('aria-setsize')).toBe('1000');
  const scroller = list.parentElement as HTMLElement;
  scroller.scrollTop = 10_000;
  scroller.dispatchEvent(new Event('scroll'));
  expect(items().some((i) => i.textContent === 'Row 500')).toBe(true);
  expect(items().length).toBeLessThan(20);
});

test('a carousel moves with its buttons and stops or loops at the ends', () => {
  const onIndexChange = vi.fn();
  mount(() => (
    <Carousel.Root aria-label="Photos" onIndexChange={onIndexChange}>
      <Carousel.Previous aria-label="Previous">‹</Carousel.Previous>
      <Carousel.Viewport>
        <Carousel.Slide>a</Carousel.Slide>
        <Carousel.Slide>b</Carousel.Slide>
      </Carousel.Viewport>
      <Carousel.Next aria-label="Next">›</Carousel.Next>
    </Carousel.Root>
  ));
  const previous = $('button[aria-label="Previous"]') as HTMLButtonElement;
  const next = $('button[aria-label="Next"]') as HTMLButtonElement;
  const slides = () => all('[role="group"]');
  expect($('[role="region"]').getAttribute('aria-label')).toBe('Photos');
  expect(slides().map((s) => s.getAttribute('aria-label'))).toEqual(['1 / 2', '2 / 2']);
  expect(previous.getAttribute('aria-disabled')).toBe('true');
  next.click();
  expect(onIndexChange).toHaveBeenLastCalledWith(1);
  expect(next.getAttribute('aria-disabled')).toBe('true');
  expect(slides()[1]?.getAttribute('data-state')).toBe('active');
  previous.click();
  expect(onIndexChange).toHaveBeenLastCalledWith(0);
});
