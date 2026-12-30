import { For } from '@brishstack/js';
import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Calendar } from '../../src/libraries/brishstack/calendar/index.js';
import { Carousel } from '../../src/libraries/brishstack/carousel/index.js';
import { Checkbox } from '../../src/libraries/brishstack/checkbox/index.js';
import { ColorPicker } from '../../src/libraries/brishstack/color-picker/index.js';
import { Combobox } from '../../src/libraries/brishstack/combobox/index.js';
import { DatePicker } from '../../src/libraries/brishstack/date-picker/index.js';
import { Field } from '../../src/libraries/brishstack/field/index.js';
import { Menubar } from '../../src/libraries/brishstack/menubar/index.js';
import { PinInput } from '../../src/libraries/brishstack/pin-input/index.js';
import { RadioGroup } from '../../src/libraries/brishstack/radio-group/index.js';
import { Select } from '../../src/libraries/brishstack/select/index.js';
import { Slider } from '../../src/libraries/brishstack/slider/index.js';
import { Splitter } from '../../src/libraries/brishstack/splitter/index.js';
import { TagsInput } from '../../src/libraries/brishstack/tags-input/index.js';
import { VirtualList } from '../../src/libraries/brishstack/virtual-list/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const sent = () => [...new FormData($('form') as HTMLFormElement)].map(([k, v]) => `${k}=${v}`);
const pointer = (el: Element, type: string, init: PointerEventInit = {}) =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, ...init }));

test('forms: disabled is not sent, required is enforced, reset restores', async () => {
  mount(() => (
    <form>
      <Select.Root name="off" disabled defaultValue="a">
        <Select.Trigger aria-label="off" />
        <Select.Content />
      </Select.Root>
      <RadioGroup.Root name="radio" disabled defaultValue="a" aria-label="r">
        <RadioGroup.Item value="a" aria-label="a" />
      </RadioGroup.Root>
      <Checkbox.Root name="on" defaultChecked aria-label="on" id="on" />
      <Checkbox.Root name="unticked" aria-label="unticked" id="unticked" />
    </form>
  ));
  expect(sent()).toEqual(['on=on']);
  $('#on').click();
  $('#unticked').click();
  ($('form') as HTMLFormElement).reset();
  await vi.waitFor(() => expect($('#unticked').getAttribute('aria-checked')).toBe('false'));
  expect($('#on').getAttribute('aria-checked')).toBe('true');
  expect(sent()).toEqual(['on=on']);
});

test('forms: a required select, combobox and radio group block submission while empty', () => {
  mount(() => (
    <>
      <form id="s">
        <Select.Root name="s" required>
          <Select.Trigger aria-label="s" />
          <Select.Content />
        </Select.Root>
      </form>
      <form id="c">
        <Combobox.Root name="c" required>
          <Combobox.Input aria-label="c" />
          <Combobox.Content />
        </Combobox.Root>
      </form>
      <form id="r">
        <RadioGroup.Root name="r" required aria-label="r">
          <RadioGroup.Item value="a" aria-label="a" />
        </RadioGroup.Root>
      </form>
    </>
  ));
  for (const id of ['#s', '#c', '#r']) expect(($(id) as HTMLFormElement).checkValidity(), id).toBe(false);
});

test('Field.Control keeps your own disabled, required and description', () => {
  mount(() => (
    <Field.Root>
      <Field.Control aria-label="x" disabled required aria-describedby="mine" />
    </Field.Root>
  ));
  const input = $('input') as HTMLInputElement;
  expect([input.disabled, input.required, input.getAttribute('aria-describedby')]).toEqual([true, true, 'mine']);
});

test('a date picker does not report a typed date outside its range', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <DatePicker.Root locale="en-US" min={{ year: 2026, month: 1, day: 1 }} onValueChange={onValueChange}>
      <DatePicker.Field aria-label="Due" />
    </DatePicker.Root>
  ));
  $('[data-segment="month"]').focus();
  await userEvent.keyboard('05051999');
  expect(onValueChange).not.toHaveBeenCalled();
  expect($('[data-segment="year"]').getAttribute('aria-invalid')).toBe('true');
  expect(($('[data-segment="year"]') as HTMLInputElement).value).toBe('1999');
});

test('a slider ignores moves after the pointer is cancelled, and measures its track', () => {
  mount(() => (
    <Slider.Root style="width: 200px">
      <div style="margin-left: 100px; width: 100px">
        <Slider.Track style="width: 100px; height: 10px">
          <Slider.Range />
        </Slider.Track>
      </div>
      <Slider.Thumb aria-label="v" />
    </Slider.Root>
  ));
  const thumb = $('[role="slider"]');
  const root = thumb.parentElement as HTMLElement;
  const track = thumb.previousElementSibling?.firstElementChild as HTMLElement;
  const left = track.getBoundingClientRect().left;
  pointer(root, 'pointerdown', { clientX: left + 50 });
  expect(thumb.getAttribute('aria-valuenow')).toBe('50');
  pointer(root, 'pointercancel');
  pointer(root, 'pointermove', { clientX: left + 90 });
  expect(thumb.getAttribute('aria-valuenow')).toBe('50');
});

test('a splitter stops dragging when the pointer is cancelled', () => {
  mount(() => (
    <Splitter.Root style="width: 400px; height: 50px">
      <Splitter.Panel>a</Splitter.Panel>
      <Splitter.Handle aria-label="h" />
      <Splitter.Panel>b</Splitter.Panel>
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  pointer(handle, 'pointerdown');
  pointer(handle, 'pointercancel');
  pointer(handle, 'pointermove', { clientX: 10 });
  expect(handle.getAttribute('aria-valuenow')).toBe('50');
});

test('slides and menubar menus follow page order when one is added first', async () => {
  const [items, setItems] = signal(['b', 'c']);
  mount(() => (
    <>
      <Carousel.Root aria-label="p">
        <Carousel.Viewport aria-label="v">
          <For each={items()}>{(v) => <Carousel.Slide>{v}</Carousel.Slide>}</For>
        </Carousel.Viewport>
      </Carousel.Root>
      <Menubar.Root aria-label="m">
        <For each={items()}>
          {(v) => (
            <Menubar.Menu value={v}>
              <Menubar.Trigger>{v}</Menubar.Trigger>
              <Menubar.Content>
                <Menubar.Item>{v} item</Menubar.Item>
              </Menubar.Content>
            </Menubar.Menu>
          )}
        </For>
      </Menubar.Root>
    </>
  ));
  setItems(['a', 'b', 'c']);
  const slides = all('[role="group"][data-state]');
  expect(slides.map((s) => s.getAttribute('aria-label'))).toEqual(['1 / 3', '2 / 3', '3 / 3']);
  expect(slides[0]?.dataset.state).toBe('active');
  // A mouse left over the bar by an earlier test would switch menus on its own.
  await userEvent.hover(all('[role="group"][data-state]')[0] as HTMLElement);
  all('[role="menubar"] button')[0]?.focus();
  await userEvent.keyboard('{Enter}');
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('a item'));
  await userEvent.keyboard('{ArrowRight}');
  await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('b item'));
});

test('a virtual list follows new item sizes', () => {
  const [sizes, setSizes] = signal([100, 20, 20]);
  mount(() => (
    <VirtualList count={3} itemSize={(i) => sizes()[i] as number} height={200} aria-label="l">
      {(i) => String(i)}
    </VirtualList>
  ));
  setSizes([20, 20, 20]);
  expect(all('[role="listitem"]').map((li) => [li.style.top, li.style.height])).toEqual([
    ['0px', '20px'],
    ['20px', '20px'],
    ['40px', '20px'],
  ]);
});

test('removing a tag, or picking a day of the next month, keeps focus', async () => {
  mount(() => (
    <>
      <TagsInput.Root defaultValue={['x', 'y']} labels={{ remove: (v) => `Remove ${v}` }}>
        <TagsInput.List>
          {(v) => (
            <TagsInput.Item value={v}>
              {v}
              <TagsInput.Remove>×</TagsInput.Remove>
            </TagsInput.Item>
          )}
        </TagsInput.List>
        <TagsInput.Input aria-label="tags" />
      </TagsInput.Root>
      <Calendar.Root locale="en-US" defaultValue={{ year: 2026, month: 12, day: 23 }}>
        <Calendar.Grid />
      </Calendar.Root>
    </>
  ));
  $('[aria-label="Remove x"]').focus();
  await userEvent.keyboard('{Enter}');
  await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove y'));
  await userEvent.keyboard('{Enter}');
  await vi.waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('tags'));
  await userEvent.click($('[data-date="2027-01-01"]'));
  await vi.waitFor(() => expect((document.activeElement as HTMLElement).dataset.date).toBe('2027-01-01'));
});

test('a right-to-left colour area maps the pointer the way the arrows go', () => {
  mount(() => (
    <div dir="rtl">
      <ColorPicker.Root>
        <ColorPicker.Area aria-label="a" style="width: 100px; height: 100px" />
      </ColorPicker.Root>
    </div>
  ));
  const area = $('[role="slider"]');
  const box = area.getBoundingClientRect();
  pointer(area, 'pointerdown', { clientX: box.right - 20, clientY: box.top + 50 });
  expect(area.getAttribute('aria-valuenow')).toBe('20');
});

test('a parent that refuses a change keeps what is shown in step', async () => {
  mount(() => (
    <>
      <Combobox.Root inputValue="ab">
        <Combobox.Input aria-label="c" />
        <Combobox.Content />
      </Combobox.Root>
      <PinInput.Root length={2} value="">
        <PinInput.Input index={0} aria-label="p" />
        <PinInput.Input index={1} aria-label="q" />
      </PinInput.Root>
    </>
  ));
  await userEvent.type($('[aria-label="c"]'), '1');
  expect(($('[aria-label="c"]') as HTMLInputElement).value).toBe('ab');
  await userEvent.type($('[aria-label="p"]'), '1');
  expect(($('[aria-label="p"]') as HTMLInputElement).value).toBe('');
});
