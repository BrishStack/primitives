import { For, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { AspectRatio } from '../../src/libraries/brishstack/aspect-ratio/index.js';
import { Avatar } from '../../src/libraries/brishstack/avatar/index.js';
import { HoverCard } from '../../src/libraries/brishstack/hover-card/index.js';
import { NavigationMenu } from '../../src/libraries/brishstack/navigation-menu/index.js';
import { Pagination } from '../../src/libraries/brishstack/pagination/index.js';
import { ScrollArea } from '../../src/libraries/brishstack/scroll-area/index.js';
import { Splitter } from '../../src/libraries/brishstack/splitter/index.js';
import { createToaster, Toast } from '../../src/libraries/brishstack/toast/index.js';
import { Toolbar } from '../../src/libraries/brishstack/toolbar/index.js';
import { TreeView } from '../../src/libraries/brishstack/tree-view/index.js';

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
const clean = async (off: string[] = []) => {
  const rules = Object.fromEntries(['region', ...off].map((id) => [id, { enabled: false }]));
  const result = await axe.run(host as HTMLElement, { rules });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
};
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

test('Avatar swaps in a real image, AspectRatio sizes a real box', async () => {
  mount(() => (
    <>
      <Avatar.Root>
        <Avatar.Image src={PIXEL} alt="Ada" />
        <Avatar.Fallback>AL</Avatar.Fallback>
      </Avatar.Root>
      <div style="width: 320px">
        <AspectRatio ratio={16 / 9} id="box">
          x
        </AspectRatio>
      </div>
    </>
  ));
  await vi.waitFor(() => expect(host?.textContent).toBe('x'));
  expect(Math.round($('#box').getBoundingClientRect().height)).toBe(180);
  await clean();
});

test('Pagination and Toolbar work from the keyboard', async () => {
  const onPageChange = vi.fn();
  mount(() => (
    <>
      <Pagination.Root count={3} onPageChange={onPageChange} aria-label="Results">
        <Pagination.Items>{(page) => <Pagination.Item page={page}>{page}</Pagination.Item>}</Pagination.Items>
      </Pagination.Root>
      <Toolbar.Root aria-label="Text">
        <Toolbar.Button>Bold</Toolbar.Button>
        <Toolbar.Button>Italic</Toolbar.Button>
      </Toolbar.Root>
    </>
  ));
  await userEvent.click(all('nav button')[1] as HTMLElement);
  expect(onPageChange).toHaveBeenLastCalledWith(2);
  const tools = all('[role="toolbar"] button');
  tools[0]?.focus();
  await press('{ArrowRight}');
  expect(document.activeElement).toBe(tools[1]);
  await clean();
});

test('HoverCard opens on a real hover', async () => {
  mount(() => (
    <HoverCard.Root openDelay={20} closeDelay={20}>
      <HoverCard.Trigger href="#ada">Ada</HoverCard.Trigger>
      <HoverCard.Content>about Ada</HoverCard.Content>
    </HoverCard.Root>
  ));
  await userEvent.hover($('a'));
  await vi.waitFor(() => expect($('[data-hover-card]')).not.toBeNull());
  await press('{Escape}');
  await vi.waitFor(() => expect($('[data-hover-card]')).toBeNull());
});

test('a toast waits while it has focus, and closing it keeps focus in the region', async () => {
  const toaster = createToaster({ duration: 300 });
  mount(() => (
    <Toast.Viewport toaster={toaster} label="Notifications">
      {(toast) => (
        <Toast.Root toast={toast}>
          <Toast.Title>{toast.title}</Toast.Title>
          <Toast.Close>Dismiss {toast.title}</Toast.Close>
        </Toast.Root>
      )}
    </Toast.Viewport>
  ));
  toaster.add({ title: 'one' });
  toaster.add({ title: 'two' });
  (all('button')[0] as HTMLElement).focus();
  await new Promise((resolve) => setTimeout(resolve, 500));
  expect(all('li')).toHaveLength(2);
  await clean();
  await press('{Enter}');
  expect(document.activeElement).toBe($('[role="region"]'));
  await vi.waitFor(() => expect(all('li')).toHaveLength(0));
});

test('NavigationMenu opens with the keyboard, Tab reaches its links, Escape returns', async () => {
  mount(() => (
    <NavigationMenu.Root aria-label="Main">
      <NavigationMenu.List>
        <NavigationMenu.Item value="a">
          <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Link href="#one">One</NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  ));
  const trigger = $('button');
  trigger.focus();
  await press('{Enter}');
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  await clean();
  $('a').focus();
  await press('{Escape}');
  expect($('a')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('TreeView is one tab stop and walks with real keys', async () => {
  mount(() => (
    <>
      <input aria-label="before" />
      <TreeView.Root aria-label="Files">
        <TreeView.Item value="src" label="src">
          <TreeView.Item value="main" label="main" />
        </TreeView.Item>
        <TreeView.Item value="readme" label="readme" />
      </TreeView.Root>
    </>
  ));
  const focused = () => (document.activeElement as HTMLElement).dataset.value;
  $('input').focus();
  await press('{Tab}');
  expect(focused()).toBe('src');
  await press('{ArrowRight}{ArrowRight}');
  expect(focused()).toBe('main');
  await press('{ArrowLeft}{ArrowLeft}');
  expect($('[data-value="src"]').getAttribute('aria-expanded')).toBe('false');
  await press('r');
  expect(focused()).toBe('readme');
  await userEvent.click($('[data-value="src"] > [data-tree-row]'));
  expect($('[data-value="src"]').getAttribute('aria-expanded')).toBe('true');
  // A tree item's name is its label, not the labels of the items inside it (the WAI-ARIA tree pattern).
  await clean(['label-content-name-mismatch']);
});

test('ScrollArea scrolls from the keyboard', async () => {
  mount(() => (
    <>
      <input aria-label="before" />
      <ScrollArea aria-label="Terms" style="height: 50px">
        <div style="height: 500px">long</div>
      </ScrollArea>
    </>
  ));
  const area = $('[role="region"]');
  area.focus();
  // PageDown: headless WebKit ignores ArrowDown even on a plain scrolling div.
  await press('{PageDown}');
  await vi.waitFor(() => expect(area.scrollTop).toBeGreaterThan(0));
  await clean();
});

test('Splitter resizes by dragging and by keys', async () => {
  mount(() => (
    <Splitter.Root style="width: 400px; height: 100px">
      <Splitter.Panel>a</Splitter.Panel>
      <Splitter.Handle aria-label="Resize" style="width: 10px" />
      <Splitter.Panel>b</Splitter.Panel>
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  const value = () => Number(handle.getAttribute('aria-valuenow'));
  const left = (handle.parentElement as HTMLElement).getBoundingClientRect().left;
  const pointer = (type: string, x: number) =>
    handle.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: left + x }));
  pointer('pointerdown', 200);
  pointer('pointermove', 100);
  pointer('pointerup', 100);
  expect(value()).toBe(25);
  expect(
    Math.round(($('[role="separator"]').previousElementSibling as HTMLElement).getBoundingClientRect().width),
  ).toBe(100);
  pointer('pointermove', 300);
  expect(value()).toBe(25);
  handle.focus();
  await press('{ArrowRight}');
  expect(value()).toBe(26);
  await clean();
});

test('a Splitter panel is a stop for Tab only while it scrolls', async () => {
  const [lines, setLines] = signal(1);
  mount(() => (
    <Splitter.Root style="width: 400px; height: 100px">
      <Splitter.Panel>
        <For each={Array.from({ length: lines() }, (_, i) => i)}>{(i) => <p>line {i}</p>}</For>
      </Splitter.Panel>
      <Splitter.Handle aria-label="Resize" style="width: 10px" />
      <Splitter.Panel style="overflow: hidden">
        <div style="height: 300px">cut off on purpose</div>
      </Splitter.Panel>
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  const [first, second] = [handle.previousElementSibling, handle.nextElementSibling] as [HTMLElement, HTMLElement];
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await frames();
  expect([first.hasAttribute('tabindex'), second.hasAttribute('tabindex')]).toEqual([false, false]);
  // More to show.
  setLines(20);
  await expect.poll(() => first.getAttribute('tabindex')).toBe('0');
  await clean();
  await userEvent.tab();
  expect(document.activeElement).toBe(first);
  await press('{End}');
  await expect.poll(() => first.scrollTop).toBeGreaterThan(0);
  setLines(1);
  await expect.poll(() => first.hasAttribute('tabindex')).toBe(false);
  // A line that grows where it is.
  (first.querySelector('p') as HTMLElement).style.height = '300px';
  await expect.poll(() => first.getAttribute('tabindex')).toBe('0');
  // Less room, and more.
  (first.querySelector('p') as HTMLElement).style.height = '40px';
  await expect.poll(() => first.hasAttribute('tabindex')).toBe(false);
  handle.parentElement?.style.setProperty('height', '50px');
  await expect.poll(() => first.getAttribute('tabindex')).toBe('0');
});

test('words straight in a Splitter panel count too, and its own tabindex has the last word', async () => {
  const [text, setText] = signal('a');
  mount(() => (
    <Splitter.Root style="width: 200px; height: 40px">
      <Splitter.Panel>{text()}</Splitter.Panel>
      <Splitter.Handle aria-label="Resize" />
      <Splitter.Panel tabindex={-1}>{text()}</Splitter.Panel>
    </Splitter.Root>
  ));
  const panels = () => [...$('[role="separator"]').parentElement!.children].filter((el) => !el.role);
  setText('many words '.repeat(40));
  await expect.poll(() => panels().map((el) => el.getAttribute('tabindex'))).toEqual(['0', '-1']);
});

test('an urgent toast is an alert inside its item, also among others, and passes axe', async () => {
  const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });
  mount(() => (
    <Toast.Viewport toaster={toaster} label="Notes">
      {(toast) => (
        <Toast.Root toast={toast} class="item" data-mine="" style="display: flex; gap: 40px">
          <Toast.Title>{toast.title}</Toast.Title>
          <Toast.Close aria-label="Dismiss">x</Toast.Close>
        </Toast.Root>
      )}
    </Toast.Viewport>
  ));
  toaster.add({ title: 'Saved' });
  toaster.add({ title: 'Failed', urgent: true });
  toaster.add({ title: 'Sent' });
  const items = all('ol > li.item[data-mine]');
  expect(items.map((li) => li.getAttribute('role'))).toEqual([null, null, null]);
  expect(all('[role="alert"]').map((el) => el.closest('li'))).toEqual([items[1]]);
  expect($('[role="alert"]').textContent).toBe('Failedx');
  // Only the alert speaks for it: the polite list does not say it again.
  expect(items.map((li) => li.getAttribute('aria-live'))).toEqual([null, 'off', null]);
  // The layout of the item reaches its parts, whichever kind it is.
  const gap = (li?: Element) => {
    const [title, close] = [li?.querySelector('div > div'), li?.querySelector('button')] as [Element, Element];
    return Math.round(close.getBoundingClientRect().left - title.getBoundingClientRect().right);
  };
  expect(items.map(gap)).toEqual([40, 40, 40]);
  await clean();
  items[1]?.focus();
  await press('{Escape}');
  expect(all('li').map((li) => li.textContent)).toEqual(['Savedx', 'Sentx']);
  expect(document.activeElement).toBe($('[role="region"]'));
});
