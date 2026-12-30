import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Calendar } from '../../src/libraries/brishstack/calendar/index.js';
import { Carousel } from '../../src/libraries/brishstack/carousel/index.js';
import { ContextMenu } from '../../src/libraries/brishstack/context-menu/index.js';
import { DateField } from '../../src/libraries/brishstack/date-field/index.js';
import { DirectionProvider, useDirection } from '../../src/libraries/brishstack/direction/index.js';
import { DropdownMenu } from '../../src/libraries/brishstack/dropdown-menu/index.js';
import { Pagination } from '../../src/libraries/brishstack/pagination/index.js';
import { Popover } from '../../src/libraries/brishstack/popover/index.js';
import { Select } from '../../src/libraries/brishstack/select/index.js';
import { TimeField } from '../../src/libraries/brishstack/time-field/index.js';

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
const pointer = (el: Element, type: string, x: number, y: number, pointerType = 'mouse') =>
  el.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: x, clientY: y, pointerType }),
  );
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('the pointer can cross a sibling on its way to an open submenu', async () => {
  mount(() => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>menu</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>more</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent style={{ width: '120px' }}>
            <DropdownMenu.Item>one</DropdownMenu.Item>
            <DropdownMenu.Item>two</DropdownMenu.Item>
            <DropdownMenu.Item>three</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
        <DropdownMenu.Item data-sibling="">sibling</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ));
  await userEvent.click($('button'));
  const trigger = all('[role="menuitem"]').find((item) => item.textContent === 'more') as HTMLElement;
  const box = trigger.getBoundingClientRect();
  pointer(trigger, 'pointermove', box.left + 5, box.top + 5);
  await vi.waitFor(() => expect(all('[role="menu"]')).toHaveLength(2));
  const sub = (all('[role="menu"]')[1] as HTMLElement).getBoundingClientRect();
  pointer(trigger, 'pointerleave', box.left + 5, box.bottom - 1);
  // Heading for the far corner of the submenu, over the sibling.
  pointer($('[data-sibling]'), 'pointermove', (box.left + sub.left) / 2, box.bottom + 3);
  expect(all('[role="menu"]')).toHaveLength(2);
  expect(document.activeElement).not.toBe($('[data-sibling]'));
  // Heading away from it.
  pointer($('[data-sibling]'), 'pointermove', box.left, box.bottom + 40);
  await vi.waitFor(() => expect(all('[role="menu"]')).toHaveLength(1));
});

test('a long touch opens a context menu, and a drag does not', async () => {
  mount(() => (
    <ContextMenu.Root>
      <ContextMenu.Trigger data-area="">area</ContextMenu.Trigger>
      <ContextMenu.Content aria-label="actions">
        <ContextMenu.Item>copy</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ));
  pointer($('[data-area]'), 'pointerdown', 10, 10, 'touch');
  pointer($('[data-area]'), 'pointermove', 60, 10, 'touch');
  await wait(800);
  expect(document.querySelector('[role="menu"]')).toBeNull();
  pointer($('[data-area]'), 'pointerdown', 10, 10, 'touch');
  await vi.waitFor(() => expect(document.querySelector('[role="menu"]')).not.toBeNull(), { timeout: 2000 });
});

test('a provider sets the locale for what is inside it', () => {
  mount(() => (
    <DirectionProvider dir="ltr" locale="de-DE">
      <Calendar.Root defaultValue={{ year: 2026, month: 12, day: 23 }}>
        <Calendar.Heading data-title="" />
      </Calendar.Root>
      <DateField.Root aria-label="d" defaultValue={{ year: 2026, month: 12, day: 23 }} />
    </DirectionProvider>
  ));
  expect($('[data-title]').textContent).toBe('Dezember 2026');
  expect(all('input[data-segment]').map((i) => i.dataset.segment)).toEqual(['day', 'month', 'year']);
});

test('settings that change later are followed', async () => {
  const [dir, setDir] = signal<'ltr' | 'rtl'>('ltr');
  const [locale, setLocale] = signal('en-US');
  const [cycle, setCycle] = signal<12 | 24>(12);
  const [offset, setOffset] = signal(0);
  const [label, setLabel] = signal('Apple');
  let direction: () => string = () => '';
  const Probe = () => {
    direction = useDirection;
    return <b data-dir="">{useDirection()}</b>;
  };
  mount(() => (
    <DirectionProvider dir={dir()}>
      <Probe />
      <DateField.Root aria-label="d" locale={locale()} defaultValue={{ year: 2026, month: 12, day: 23 }} />
      <TimeField.Root
        aria-label="t"
        locale="en-US"
        hourCycle={cycle()}
        defaultValue={{ hour: 15, minute: 0, second: 0 }}
      />
      <Popover.Root defaultOpen offset={offset()}>
        <Popover.Trigger style={{ position: 'fixed', top: '100px', left: '100px' }}>p</Popover.Trigger>
        <Popover.Content aria-label="pop">x</Popover.Content>
      </Popover.Root>
      <Select.Root defaultValue="a">
        <Select.Trigger aria-label="fruit" data-fruit="">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="a">{label()}</Select.Item>
        </Select.Content>
      </Select.Root>
    </DirectionProvider>
  ));
  const segments = () => all('[aria-label="d"] input').map((i) => i.dataset.segment);
  expect(segments()).toEqual(['month', 'day', 'year']);
  setLocale('en-GB');
  await vi.waitFor(() => expect(segments()).toEqual(['day', 'month', 'year']));
  expect(all('[aria-label="d"] input').map((i) => (i as HTMLInputElement).value)).toEqual(['23', '12', '2026']);

  const hour = () => ($('[aria-label="t"] [data-segment="hour"]') as HTMLInputElement).value;
  expect(hour()).toBe('03');
  setCycle(24);
  await vi.waitFor(() => expect(hour()).toBe('15'));

  setDir('rtl');
  await vi.waitFor(() => expect($('[data-dir]').textContent).toBe('rtl'));
  expect(direction).toBeDefined();

  const top = () => $('[aria-label="pop"]').getBoundingClientRect().top;
  const before = top();
  setOffset(20);
  await vi.waitFor(() => expect(Math.round(top() - before)).toBe(20));

  await vi.waitFor(() => expect($('[data-fruit]').textContent).toContain('Apple'));
  setLabel('Aam');
  await vi.waitFor(() => expect($('[data-fruit]').textContent).toContain('Aam'));
});

test('a button that reaches the end keeps the focus', async () => {
  mount(() => (
    <>
      <Pagination.Root count={2} aria-label="pages">
        <Pagination.Next aria-label="next page">›</Pagination.Next>
      </Pagination.Root>
      <Carousel.Root aria-label="c">
        <Carousel.Viewport>
          <Carousel.Slide>1</Carousel.Slide>
          <Carousel.Slide>2</Carousel.Slide>
        </Carousel.Viewport>
        <Carousel.Next aria-label="next slide">›</Carousel.Next>
      </Carousel.Root>
      <Calendar.Root
        locale="en-US"
        defaultValue={{ year: 2026, month: 12, day: 23 }}
        max={{ year: 2027, month: 1, day: 5 }}
      >
        <Calendar.Next aria-label="next month">›</Calendar.Next>
        <Calendar.Grid />
      </Calendar.Root>
    </>
  ));
  for (const name of ['next page', 'next slide', 'next month']) {
    const button = $(`[aria-label="${name}"]`);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(button.getAttribute('aria-disabled')).toBe('true'));
    await wait(50);
    expect(document.activeElement).toBe(button);
  }
});
