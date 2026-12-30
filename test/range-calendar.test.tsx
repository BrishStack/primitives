import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Calendar, type DateRange } from '../src/libraries/brishstack/calendar/index.js';
import { Carousel } from '../src/libraries/brishstack/carousel/index.js';

let dispose: () => void;
afterEach(() => {
  dispose();
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  dispose = render(view as never, document.body.appendChild(document.createElement('div')));
};
const day = (n: number) =>
  document.querySelector(`[data-date="2026-12-${String(n).padStart(2, '0')}"]:not([data-outside])`) as HTMLElement;
const date = (n: number) => ({ year: 2026, month: 12, day: n });
const marks = () =>
  [...document.querySelectorAll<HTMLElement>('[data-range]')].map(
    (el) => `${Number(el.dataset.date?.slice(-2))} ${el.dataset.range}`,
  );
const Range = (props: Parameters<typeof Calendar.Range>[0]) => (
  <Calendar.Range locale="en-GB" defaultValue={{ start: date(14), end: date(16) }} {...props}>
    <Calendar.Heading />
    <Calendar.Grid />
  </Calendar.Range>
);

test('a range shows its start, middle and end, all selected', () => {
  mount(() => <Range />);
  expect(marks()).toEqual(['14 start', '15 middle', '16 end']);
  expect(document.querySelectorAll('[aria-selected=true]').length).toBe(3);
  expect(document.querySelector('[role=grid]')?.getAttribute('aria-multiselectable')).toBe('true');
});

test('two days make a range, in either order, and only then is it reported', () => {
  const onValueChange = vi.fn<(range: DateRange) => void>();
  mount(() => <Range onValueChange={onValueChange} />);
  day(20).click();
  expect(marks()).toEqual(['20 only']);
  expect(onValueChange).not.toHaveBeenCalled();
  day(18).dispatchEvent(new PointerEvent('pointerenter'));
  expect(marks()).toEqual(['18 start', '19 middle', '20 end']);
  day(17).click();
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ start: date(17), end: date(20) });
  expect(marks()).toEqual(['17 start', '18 middle', '19 middle', '20 end']);
});

test('the keyboard shows the range as it goes, and one day can be a whole range', () => {
  const onValueChange = vi.fn();
  mount(() => <Range onValueChange={onValueChange} />);
  day(10).click();
  day(10).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  expect(marks()).toEqual(['10 start', '11 end']);
  day(10).click();
  expect(onValueChange).toHaveBeenCalledWith({ start: date(10), end: date(10) });
  expect(marks()).toEqual(['10 only']);
});

test('a range does not run over a day that cannot be chosen: it starts again there', () => {
  const onValueChange = vi.fn();
  mount(() => <Range onValueChange={onValueChange} isDateUnavailable={(d) => d.day === 12} />);
  day(10).click();
  day(14).click();
  expect(onValueChange).not.toHaveBeenCalled();
  expect(marks()).toEqual(['14 only']);
});

test('a range the parent owns stays until the parent changes it', () => {
  mount(() => <Range value={{ start: date(1), end: date(2) }} />);
  day(5).click();
  day(6).click();
  expect(marks()).toEqual(['1 start', '2 end']);
});

test('Carousel.Dots marks the current slide, for the eye only', () => {
  mount(() => (
    <Carousel.Root aria-label="Photos" defaultIndex={1}>
      <Carousel.Viewport aria-label="Slides">
        <Carousel.Slide>1</Carousel.Slide>
        <Carousel.Slide>2</Carousel.Slide>
      </Carousel.Viewport>
      <Carousel.Dots data-dots="" />
    </Carousel.Root>
  ));
  const dots = document.querySelector('[data-dots]') as HTMLElement;
  expect(dots.getAttribute('aria-hidden')).toBe('true');
  expect([...dots.children].map((dot) => (dot as HTMLElement).dataset.state)).toEqual(['inactive', 'active']);
});

test('a named viewport is a group, so that its name is read; without a name it has no role', () => {
  mount(() => (
    <Carousel.Root aria-label="Teas">
      <Carousel.Viewport aria-label="Slides" />
      <Carousel.Viewport aria-labelledby="elsewhere" />
      <Carousel.Viewport />
      <Carousel.Viewport aria-label="Slides" role="list" />
    </Carousel.Root>
  ));
  expect([...document.querySelectorAll('[tabindex]')].map((el) => el.getAttribute('role'))).toEqual([
    'group',
    'group',
    null,
    'list',
  ]);
});
