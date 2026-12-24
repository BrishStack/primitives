import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { ContextMenu } from '../../src/context-menu/index.js';
import { DropdownMenu } from '../../src/dropdown-menu/index.js';
import { Menubar } from '../../src/menubar/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});
const Demo = () => (
  <main>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger id="open">Actions</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item>Copy</DropdownMenu.Item>
        <DropdownMenu.Item>Paste</DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.Item>Email</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
    <ContextMenu.Root>
      <ContextMenu.Trigger id="area" style="width: 200px; height: 80px; margin-top: 200px">
        right click me
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="Area">
        <ContextMenu.Item>Reload</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
    <Menubar.Root aria-label="App">
      <Menubar.Menu value="file">
        <Menubar.Trigger>File</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>New</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
      <Menubar.Menu value="edit">
        <Menubar.Trigger>Edit</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>Undo</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar.Root>
    <button type="button" id="after">
      after
    </button>
  </main>
);
const mount = () => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent =
    'body { margin: 0; min-height: 100vh } [role="menu"] { width: 140px; background: #fff; border: 1px solid }';
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(() => <Demo />, host);
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const menus = () => document.querySelectorAll('[role="menu"]').length;
const focused = () => document.activeElement?.textContent;
const item = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent === text)!;

test('dropdown: keyboard open, submenu in and out, Escape back to the trigger', async () => {
  mount();
  $('#open').focus();
  await userEvent.keyboard('{Enter}');
  expect(focused()).toBe('Copy');
  await userEvent.keyboard('{End}{ArrowRight}');
  expect([menus(), focused()]).toEqual([2, 'Email']);
  await userEvent.keyboard('{ArrowLeft}');
  expect([menus(), focused()]).toEqual([1, 'Share']);
  await userEvent.keyboard('{Escape}');
  expect(menus()).toBe(0);
  expect(document.activeElement).toBe($('#open'));
});

test('dropdown: it sits under its trigger, hover opens a submenu beside it, outside press closes all', async () => {
  mount();
  await userEvent.click($('#open'));
  await new Promise((r) => requestAnimationFrame(() => r(undefined)));
  const menu = $('[role="menu"]').getBoundingClientRect();
  expect(Math.round(menu.top)).toBeGreaterThanOrEqual(Math.round($('#open').getBoundingClientRect().bottom));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  const sub = [...document.querySelectorAll('[role="menu"]')][1]!.getBoundingClientRect();
  expect(Math.round(sub.left)).toBeGreaterThanOrEqual(Math.round(menu.right) - 1);
  await userEvent.click($('#after'));
  expect(menus()).toBe(0);
});

test('dropdown: pressing a parent item while a submenu is open does not close everything', async () => {
  mount();
  await userEvent.click($('#open'));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  await userEvent.hover(item('Copy'));
  await vi.waitFor(() => expect(menus()).toBe(1));
});

test('context menu: a real right-click opens it at the pointer', async () => {
  mount();
  await userEvent.click($('#area'), { button: 'right' });
  expect(menus()).toBe(1);
  expect(focused()).toBe('Reload');
  await userEvent.keyboard('{Escape}');
  expect(menus()).toBe(0);
});

test('menubar: arrows walk the bar and switch open menus', async () => {
  mount();
  item('File').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(focused()).toBe('Edit');
  await userEvent.keyboard('{ArrowDown}');
  expect(focused()).toBe('Undo');
  await userEvent.keyboard('{ArrowRight}');
  expect([focused(), menus()]).toEqual(['New', 1]);
  await userEvent.keyboard('{Escape}');
  expect(focused()).toBe('File');
});

test('axe: closed, a menu with a submenu, and the menubar open', async () => {
  mount();
  const check = async () => {
    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  };
  await check();
  await userEvent.click($('#open'));
  await userEvent.keyboard('{End}{ArrowRight}');
  await check();
  await userEvent.keyboard('{Escape}{Escape}');
  item('File').focus();
  await userEvent.keyboard('{ArrowDown}');
  await check();
});

test('right-to-left: the left arrow opens a submenu and the right arrow closes it', async () => {
  mount();
  document.documentElement.setAttribute('dir', 'rtl');
  $('#open').focus();
  await userEvent.keyboard('{Enter}{End}{ArrowLeft}');
  expect([menus(), focused()]).toEqual([2, 'Email']);
  await userEvent.keyboard('{ArrowRight}');
  expect([menus(), focused()]).toEqual([1, 'Share']);
  document.documentElement.removeAttribute('dir');
});

test('offset leaves a gap between the button and its menu, in a menubar too', async () => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <>
        <DropdownMenu.Root offset={6}>
          <DropdownMenu.Trigger id="gap">Order</DropdownMenu.Trigger>
          <DropdownMenu.Content>
            <DropdownMenu.Item>Copy</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
        <Menubar.Root aria-label="App">
          <Menubar.Menu value="file" offset={4}>
            <Menubar.Trigger id="file">File</Menubar.Trigger>
            <Menubar.Content>
              <Menubar.Item>New</Menubar.Item>
            </Menubar.Content>
          </Menubar.Menu>
        </Menubar.Root>
      </>
    ),
    host,
  );
  for (const [id, gap] of [
    ['gap', 6],
    ['file', 4],
  ] as const) {
    const trigger = document.getElementById(id) as HTMLElement;
    await userEvent.click(trigger);
    const menu = document.querySelector('[role=menu]') as HTMLElement;
    expect(menu.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
    await userEvent.keyboard('{Escape}');
  }
});
