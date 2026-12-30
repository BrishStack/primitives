import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Carousel } from '../../src/libraries/brishstack/carousel/index.js';
import { ColorPicker } from '../../src/libraries/brishstack/color-picker/index.js';
import { Command } from '../../src/libraries/brishstack/command/index.js';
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
const press = (keys: string) => userEvent.keyboard(keys);
const clean = async () => {
  const result = await axe.run(host as HTMLElement, { rules: { region: { enabled: false } } });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
};

test('the colour area and hue follow the pointer and the keys', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <ColorPicker.Root defaultValue="#ff0000" onValueChange={onValueChange}>
      <ColorPicker.Area aria-label="Shade" style="width: 100px; height: 100px" />
      <ColorPicker.Hue aria-label="Hue" style="width: 360px; height: 20px" />
      <ColorPicker.Input aria-label="Hex" />
      <ColorPicker.Swatch />
    </ColorPicker.Root>
  ));
  const [area, hue] = all('[role="slider"]') as [HTMLElement, HTMLElement];
  await userEvent.click(hue, { position: { x: 120, y: 10 } });
  expect(onValueChange).toHaveBeenLastCalledWith('#00ff00');
  await userEvent.click(area, { position: { x: 50, y: 50 } });
  await vi.waitFor(() => expect(Math.abs(Number(area.getAttribute('aria-valuenow')) - 50)).toBeLessThanOrEqual(2));
  expect(document.activeElement).toBe(area);
  await press('{Home}');
  expect(($('input') as HTMLInputElement).value).toMatch(/^#([0-9a-f]{2})\1\1$/);
  await userEvent.fill($('input'), '#123456');
  await press('{Tab}');
  expect(onValueChange).toHaveBeenLastCalledWith('#123456');
  await clean();
});

test('a command list is driven from the input with real typing', async () => {
  const onSelect = vi.fn();
  mount(() => (
    <Command.Root label="Commands">
      <Command.Input />
      <Command.List>
        <Command.Group heading="File">
          <Command.Item value="new" onSelect={onSelect}>
            New file
          </Command.Item>
          <Command.Item value="open" onSelect={onSelect}>
            Open
          </Command.Item>
        </Command.Group>
      </Command.List>
      <Command.Empty>Nothing</Command.Empty>
    </Command.Root>
  ));
  const input = $('input');
  await userEvent.click(input);
  await press('{ArrowDown}{Enter}');
  expect(onSelect).toHaveBeenLastCalledWith('open');
  await userEvent.click($('[role="option"]'));
  expect(onSelect).toHaveBeenLastCalledWith('new');
  expect(document.activeElement).toBe(input);
  await clean();
  await press('zzz');
  expect($('[role="status"]').textContent).toBe('Nothing');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  await clean();
});

test('a virtual list shows the rows at the scrolled place', async () => {
  mount(() => (
    <VirtualList count={10_000} itemSize={20} height={100} aria-label="Rows">
      {(index) => `Row ${index}`}
    </VirtualList>
  ));
  const scroller = $('[role="list"]').parentElement as HTMLElement;
  scroller.scrollTop = 100_000;
  await vi.waitFor(() => expect(host?.textContent).toContain('Row 5000'));
  const row = all('[role="listitem"]').find((el) => el.textContent === 'Row 5000') as HTMLElement;
  expect(Math.round(row.getBoundingClientRect().top - scroller.getBoundingClientRect().top)).toBe(0);
  expect(all('[role="listitem"]').length).toBeLessThan(15);
  await clean();
});

for (const dir of ['ltr', 'rtl']) {
  test(`a carousel scrolls to its slide, and follows a swipe (${dir})`, async () => {
    const onIndexChange = vi.fn();
    mount(() => (
      <div dir={dir as 'ltr' | 'rtl'} style="width: 300px">
        <Carousel.Root aria-label="Photos" onIndexChange={onIndexChange}>
          <Carousel.Viewport aria-label="Slides">
            <Carousel.Slide>a</Carousel.Slide>
            <Carousel.Slide>b</Carousel.Slide>
            <Carousel.Slide>c</Carousel.Slide>
          </Carousel.Viewport>
          <Carousel.Previous aria-label="Previous">‹</Carousel.Previous>
          <Carousel.Next aria-label="Next">›</Carousel.Next>
        </Carousel.Root>
      </div>
    ));
    const viewport = $('[role="group"][data-state]').parentElement as HTMLElement;
    const offBy = (i: number) =>
      Math.abs(
        Math.round(
          all('[role="group"][data-state]')[i]!.getBoundingClientRect().left - viewport.getBoundingClientRect().left,
        ),
      );
    await userEvent.click($('button[aria-label="Next"]'));
    await vi.waitFor(() => expect(offBy(1)).toBeLessThanOrEqual(1), { timeout: 3000 });
    viewport.scrollBy({ left: dir === 'rtl' ? -300 : 300 });
    await vi.waitFor(() => expect(onIndexChange).toHaveBeenLastCalledWith(2), { timeout: 3000 });
    await clean();
  });
}
