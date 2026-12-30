import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { AspectRatio } from '../src/libraries/brishstack/aspect-ratio/index.js';
import { Avatar } from '../src/libraries/brishstack/avatar/index.js';
import { HoverCard } from '../src/libraries/brishstack/hover-card/index.js';
import { createPagination, Pagination } from '../src/libraries/brishstack/pagination/index.js';
import { Toolbar } from '../src/libraries/brishstack/toolbar/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
  vi.useRealTimers();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const key = (el: Element, name: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));

test('Avatar shows the fallback until the image loads, and keeps it if the image fails', () => {
  mount(() => (
    <Avatar.Root>
      <Avatar.Image src="data:," alt="Ada" />
      <Avatar.Fallback>AL</Avatar.Fallback>
    </Avatar.Root>
  ));
  const img = $<HTMLImageElement>('img');
  expect(img.style.display).toBe('none');
  expect(host.textContent).toBe('AL');
  img.dispatchEvent(new Event('load'));
  expect(img.style.display).toBe('');
  expect(host.textContent).toBe('');
  img.dispatchEvent(new Event('error'));
  expect(host.textContent).toBe('AL');
});

test('AspectRatio keeps its box at the ratio', () => {
  mount(() => <AspectRatio ratio={16 / 9}>x</AspectRatio>);
  expect($('div > div').style.aspectRatio).toContain(String(16 / 9));
});

test('pagination lists first, last, neighbours and gaps', () => {
  const api = createPagination({ count: () => 10 });
  const list = (page: number) => {
    api.setPage(page);
    return api.items().join(' ');
  };
  expect(list(1)).toBe('1 2 3 4 5 gap 10');
  expect(list(5)).toBe('1 gap 4 5 6 gap 10');
  expect(list(10)).toBe('1 gap 6 7 8 9 10');
  expect(createPagination({ count: () => 3 }).items()).toEqual([1, 2, 3]);
  api.setPage(99);
  expect(api.page()).toBe(10);
  api.setPage(-1);
  expect(api.page()).toBe(1);
});

test('Pagination marks the current page and disables the ends', () => {
  const onPageChange = vi.fn();
  mount(() => (
    <Pagination.Root count={3} onPageChange={onPageChange} aria-label="Results">
      <Pagination.Previous>Back</Pagination.Previous>
      <Pagination.Items>{(page) => <Pagination.Item page={page}>{page}</Pagination.Item>}</Pagination.Items>
      <Pagination.Next>More</Pagination.Next>
    </Pagination.Root>
  ));
  const buttons = () => all('button');
  expect($('nav').getAttribute('aria-label')).toBe('Results');
  expect((buttons()[0] as HTMLButtonElement).getAttribute('aria-disabled')).toBe('true');
  expect(buttons()[1]?.getAttribute('aria-current')).toBe('page');
  buttons()[4]?.click();
  expect(onPageChange).toHaveBeenLastCalledWith(2);
  expect(buttons()[2]?.getAttribute('aria-current')).toBe('page');
});

test('a toolbar is one tab stop that the arrows walk', () => {
  mount(() => (
    <Toolbar.Root aria-label="Text">
      <Toolbar.Button>Bold</Toolbar.Button>
      <Toolbar.Separator />
      <Toolbar.Button disabled>Off</Toolbar.Button>
      <Toolbar.Link href="#help">Help</Toolbar.Link>
    </Toolbar.Root>
  ));
  const items = () => all('button, a');
  expect($('[role="toolbar"]').getAttribute('aria-label')).toBe('Text');
  expect(items().map((i) => i.tabIndex)).toEqual([0, -1, -1]);
  items()[0]!.focus();
  key(items()[0]!, 'ArrowRight');
  expect(document.activeElement).toBe(items()[2]);
  expect(items().map((i) => i.tabIndex)).toEqual([-1, -1, 0]);
});

test('a hover card opens after a delay, stays while you are on it, and closes', () => {
  vi.useFakeTimers();
  mount(() => (
    <HoverCard.Root openDelay={100} closeDelay={50}>
      <HoverCard.Trigger href="#ada">Ada</HoverCard.Trigger>
      <HoverCard.Content>about Ada</HoverCard.Content>
    </HoverCard.Root>
  ));
  const trigger = $('a');
  const card = () => $('[data-hover-card]');
  const pointer = (el: Element, type: string) => el.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' }));
  pointer(trigger, 'pointerenter');
  vi.advanceTimersByTime(99);
  expect(card()).toBeNull();
  vi.advanceTimersByTime(1);
  expect(card().textContent).toBe('about Ada');
  pointer(trigger, 'pointerleave');
  pointer(card(), 'pointerenter');
  vi.advanceTimersByTime(200);
  expect(card()).not.toBeNull();
  pointer(card(), 'pointerleave');
  vi.advanceTimersByTime(50);
  expect(card()).toBeNull();
  pointer(trigger, 'pointerenter');
  vi.advanceTimersByTime(100);
  key(document.body, 'Escape');
  expect(card()).toBeNull();
});

test('Pagination as links: a link has no button type', () => {
  mount(() => (
    <Pagination.Root count={2} aria-label="Results">
      <Pagination.Item as="a" page={1} {...{ href: '?page=1' }}>
        1
      </Pagination.Item>
      <Pagination.Next>Next</Pagination.Next>
    </Pagination.Root>
  ));
  expect(document.querySelector('nav a')?.hasAttribute('type')).toBe(false);
  expect(document.querySelector('nav button')?.getAttribute('type')).toBe('button');
});
