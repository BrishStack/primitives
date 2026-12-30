import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Calendar } from '../../src/libraries/brishstack/calendar/index.js';
import { Carousel } from '../../src/libraries/brishstack/carousel/index.js';

let dispose: () => void;
afterEach(() => {
  dispose();
  document.body.textContent = '';
  document.documentElement.dir = '';
});
const mount = (view: () => unknown) => {
  dispose = render(view as never, document.body.appendChild(document.createElement('main')));
};
const marks = () =>
  [...document.querySelectorAll<HTMLElement>('[data-range]')].map(
    (el) => `${Number(el.dataset.date?.slice(-2))} ${el.dataset.range}`,
  );

test('a range is chosen with real keys, and with the pointer', async () => {
  let chosen = '';
  mount(() => (
    <Calendar.Range
      locale="en-GB"
      min={{ year: 2026, month: 12, day: 1 }}
      defaultValue={{ start: { year: 2026, month: 12, day: 14 }, end: { year: 2026, month: 12, day: 14 } }}
      onValueChange={({ start, end }) => {
        chosen = `${start.day}-${end.day}`;
      }}
    >
      <Calendar.Heading />
      <Calendar.Grid />
    </Calendar.Range>
  ));
  await userEvent.keyboard('{Tab}{ArrowRight}{Enter}{ArrowDown}');
  expect(marks().length).toBe(8);
  await userEvent.keyboard('{Enter}');
  expect(chosen).toBe('15-22');
  await userEvent.click(document.querySelector('[data-date="2026-12-10"]') as Element);
  await userEvent.hover(document.querySelector('[data-date="2026-12-08"]') as Element);
  await expect.poll(marks).toEqual(['8 start', '9 middle', '10 end']);
  await userEvent.click(document.querySelector('[data-date="2026-12-08"]') as Element);
  expect(chosen).toBe('8-10');
  const { violations } = await axe.run(document.querySelector('main') as Element);
  expect(violations.map((v) => v.id).filter((id) => id !== 'color-contrast' && id !== 'region')).toEqual([]);
});

test.each(['ltr', 'rtl'])(
  'a carousel with padding shows its neighbours, and reaches the last slide, %s',
  async (dir) => {
    await page.viewport(600, 400);
    document.documentElement.dir = dir;
    let index = 0;
    mount(() => (
      <Carousel.Root
        aria-label="Photos"
        onIndexChange={(next) => {
          index = next;
        }}
      >
        <Carousel.Viewport aria-label="Slides" style="padding-inline:15%;scroll-padding-inline:15%">
          {[1, 2, 3].map((n) => (
            <Carousel.Slide data-n={n}>{n}</Carousel.Slide>
          ))}
        </Carousel.Viewport>
        <Carousel.Next>Next</Carousel.Next>
      </Carousel.Root>
    ));
    const next = document.querySelector('button') as HTMLElement;
    const strip = (document.querySelector('[aria-label=Slides]') as Element).getBoundingClientRect();
    const middle = (n: number) => {
      const { left, right } = (document.querySelector(`[data-n="${n}"]`) as Element).getBoundingClientRect();
      return Math.abs((left + right) / 2 - (strip.left + strip.right) / 2);
    };
    expect(middle(1)).toBeLessThan(2);
    await userEvent.click(next);
    await expect.poll(() => middle(2), { timeout: 3000 }).toBeLessThan(2);
    await userEvent.click(next);
    await expect.poll(() => middle(3), { timeout: 3000 }).toBeLessThan(2);
    // Longer than it takes to call a swipe finished: the last slide stays the current one.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(index).toBe(2);
  },
);

test('a carousel starts on the slide it is told to, at once, also when it was hidden at first', async () => {
  const seen = () => {
    const strip = document.querySelector('[aria-label=Slides]') as Element;
    const { left } = strip.getBoundingClientRect();
    return [...strip.children].findIndex((slide) => Math.abs(slide.getBoundingClientRect().left - left) < 2);
  };
  mount(() => (
    <div id="tab" style="display:none">
      <Carousel.Root aria-label="Photos" defaultIndex={1}>
        <Carousel.Viewport aria-label="Slides">
          <Carousel.Slide>1</Carousel.Slide>
          <Carousel.Slide>2</Carousel.Slide>
          <Carousel.Slide>3</Carousel.Slide>
        </Carousel.Viewport>
      </Carousel.Root>
    </div>
  ));
  (document.querySelector('#tab') as HTMLElement).style.display = '';
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  expect(seen()).toBe(1);
});

test.each(['ltr', 'rtl'])('a carousel keeps its slide in place when its size changes, %s', async (dir) => {
  document.documentElement.dir = dir;
  mount(() => (
    <div id="frame" style="width:600px">
      <Carousel.Root aria-label="Photos" defaultIndex={1}>
        <Carousel.Viewport aria-label="Slides" style="gap:10px;padding-inline:15%;scroll-padding-inline:15%">
          {[1, 2, 3].map((n) => (
            <Carousel.Slide data-n={n}>{n}</Carousel.Slide>
          ))}
        </Carousel.Viewport>
        <Carousel.Dots data-dots="" />
      </Carousel.Root>
    </div>
  ));
  const middle = (el: Element) => (el.getBoundingClientRect().left + el.getBoundingClientRect().right) / 2;
  const off = () =>
    Math.abs(
      middle(document.querySelector('[data-n="2"]') as Element) -
        middle(document.querySelector('[aria-label=Slides]') as Element),
    );
  await expect.poll(off).toBeLessThan(2);
  for (const width of [420, 280, 500]) {
    (document.querySelector('#frame') as HTMLElement).style.width = `${width}px`;
    // Past the moment at which a scroll counts as finished.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(off()).toBeLessThan(2);
  }
  expect([...document.querySelectorAll('[data-dots] > span')].map((el) => el.getAttribute('data-state'))).toEqual([
    'inactive',
    'active',
    'inactive',
  ]);
});
