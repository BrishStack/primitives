import { createRoot, effect, signal } from '@brishstack/js';
import { afterEach, expect, test } from 'vitest';
import { autoUpdate } from '../../src/components/positioning/auto-update.js';
import type { Placement } from '../../src/components/positioning/compute.js';
import { createPosition, type PositionOptions } from '../../src/components/positioning/create-position.js';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const off of cleanups.splice(0)) off();
  document.body.textContent = '';
});

const frames = (count = 3) =>
  new Promise<void>((resolve) => {
    let seen = 0;
    const tick = () => (++seen >= count ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });

const element = (parent: ParentNode, css: string, tag = 'div') => {
  const el = parent.appendChild(document.createElement(tag));
  el.style.cssText = css;
  return el;
};

/** A floating box that follows `options`, with its styles applied to it. */
const follow = (floating: HTMLElement, options: Omit<PositionOptions, 'floating'>) => {
  const dispose = createRoot((dispose) => {
    const api = createPosition({ ...options, floating: () => floating });
    effect(() => Object.assign(floating.style, api.styles()));
    cleanups.push(dispose);
    return { dispose, api };
  });
  return dispose;
};
const rect = (el: Element) => el.getBoundingClientRect();

test('the box sits under the centre of its anchor, offset below', async () => {
  const anchor = element(document.body, 'position: absolute; left: 200px; top: 100px; width: 80px; height: 30px');
  const floating = element(document.body, 'width: 120px; height: 50px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom', offset: 8 });
  await frames();
  const a = rect(anchor);
  const f = rect(floating);
  expect(Math.round(f.left + f.width / 2)).toBe(Math.round(a.left + a.width / 2));
  expect(Math.round(f.top)).toBe(Math.round(a.bottom + 8));
});

test('a box can be as wide as its anchor through --anchor-width, and still ends where the anchor ends', async () => {
  const anchor = element(document.body, 'position: absolute; left: 200px; top: 100px; width: 180px; height: 30px');
  const floating = element(document.body, 'width: 20px; min-width: var(--anchor-width); height: 50px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom-end' });
  await frames();
  expect(rect(floating).width).toBe(180);
  expect(Math.round(rect(floating).right)).toBe(Math.round(rect(anchor).right));
  anchor.style.width = '240px';
  await frames();
  expect(rect(floating).width).toBe(240);
});

test('it flips to the top near the bottom of the viewport, and reports it', async () => {
  const anchor = element(
    document.body,
    `position: fixed; left: 200px; top: ${window.innerHeight - 40}px; width: 80px; height: 30px`,
  );
  const floating = element(document.body, 'width: 120px; height: 100px');
  const [open] = signal(true);
  let reported: Placement | undefined;
  createRoot((dispose) => {
    cleanups.push(dispose);
    const api = createPosition({
      anchor: () => anchor,
      floating: () => floating,
      open,
      placement: () => 'bottom',
      offset: 8,
    });
    effect(() => {
      Object.assign(floating.style, api.styles());
      reported = api.placement();
    });
  });
  await frames();
  expect(reported).toBe('top');
  expect(Math.round(rect(floating).bottom)).toBe(Math.round(rect(anchor).top - 8));
});

test('scrolling a container the anchor is in moves the box with it', async () => {
  const scroller = element(
    document.body,
    'position: absolute; top: 50px; left: 50px; width: 300px; height: 200px; overflow: auto',
  );
  element(scroller, 'height: 1000px; position: relative');
  const anchor = element(
    scroller.firstElementChild as HTMLElement,
    'position: absolute; top: 100px; left: 20px; width: 60px; height: 20px',
  );
  const floating = element(document.body, 'width: 50px; height: 20px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom' });
  await frames();
  const before = rect(floating).top;
  scroller.scrollTop = 40;
  await frames();
  expect(Math.round(before - rect(floating).top)).toBe(40);
});

test('resizing the anchor moves the box', async () => {
  const anchor = element(document.body, 'position: absolute; left: 100px; top: 100px; width: 40px; height: 20px');
  const floating = element(document.body, 'width: 100px; height: 20px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom' });
  await frames();
  anchor.style.width = '140px';
  await frames();
  expect(Math.round(rect(floating).left + rect(floating).width / 2)).toBe(
    Math.round(rect(anchor).left + rect(anchor).width / 2),
  );
});

test('it works for an anchor inside a shadow root', async () => {
  const host = element(document.body, 'position: absolute; left: 150px; top: 120px');
  const shadow = host.attachShadow({ mode: 'open' });
  const anchor = element(shadow, 'width: 60px; height: 20px');
  const floating = element(document.body, 'width: 60px; height: 20px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom' });
  await frames();
  expect(Math.round(rect(floating).left)).toBe(Math.round(rect(anchor).left));
  expect(Math.round(rect(floating).top)).toBe(Math.round(rect(anchor).bottom));
});

test('a virtual anchor (a point) works, for context menus', async () => {
  const floating = element(document.body, 'width: 100px; height: 40px');
  const [open] = signal(true);
  const point = { getBoundingClientRect: () => new DOMRect(300, 200, 0, 0) };
  follow(floating, { anchor: () => point, open, placement: () => 'bottom-start' });
  await frames();
  expect(Math.round(rect(floating).left)).toBe(300);
  expect(Math.round(rect(floating).top)).toBe(200);
});

test('in right-to-left, bottom-start lines up the right edges (Review Focus 4)', async () => {
  const wrapper = element(document.body, 'direction: rtl');
  const anchor = element(wrapper, 'position: absolute; left: 300px; top: 100px; width: 80px; height: 20px');
  const floating = element(wrapper, 'width: 120px; height: 20px');
  const [open] = signal(true);
  follow(floating, { anchor: () => anchor, open, placement: () => 'bottom-start', dir: () => 'rtl' });
  await frames();
  expect(Math.round(rect(floating).right)).toBe(Math.round(rect(anchor).right));
});

test('nothing is measured while closed, and it follows again when opened', async () => {
  const anchor = element(document.body, 'position: absolute; left: 100px; top: 100px; width: 40px; height: 20px');
  const floating = element(document.body, 'width: 40px; height: 20px');
  const [open, setOpen] = signal(false);
  const { api } = follow(floating, { anchor: () => anchor, open, placement: () => 'bottom' });
  await frames();
  expect(api.x()).toBe(0);
  expect(api.y()).toBe(0);
  setOpen(true);
  await frames();
  expect(Math.round(api.y())).toBe(Math.round(rect(anchor).bottom));
  expect(Math.round(rect(floating).top)).toBe(Math.round(rect(anchor).bottom));
});

test('disposing stops the updates', async () => {
  const anchor = element(document.body, 'position: absolute; left: 100px; top: 100px; width: 40px; height: 20px');
  const floating = element(document.body, 'width: 40px; height: 20px');
  const [open] = signal(true);
  const dispose = follow(floating, { anchor: () => anchor, open, placement: () => 'bottom' }).dispose;
  await frames();
  dispose();
  const top = floating.style.top;
  anchor.style.top = '300px';
  await frames();
  expect(floating.style.top).toBe(top);
});

test('autoUpdate calls update once per frame however many things changed, and stops on dispose', async () => {
  const anchor = element(document.body, 'width: 40px; height: 20px');
  const floating = element(document.body, 'width: 40px; height: 20px');
  let calls = 0;
  const stop = autoUpdate(anchor, floating, () => calls++);
  anchor.style.width = '50px';
  floating.style.width = '50px';
  window.dispatchEvent(new Event('resize'));
  await frames(2);
  const settled = calls;
  expect(settled).toBeGreaterThan(0);
  expect(settled).toBeLessThanOrEqual(3);
  stop();
  anchor.style.width = '90px';
  await frames();
  expect(calls).toBe(settled);
});
