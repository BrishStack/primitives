import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { ContextMenu } from '../src/libraries/brishstack/context-menu/index.js';
import { DropdownMenu } from '../src/libraries/brishstack/dropdown-menu/index.js';
import { Menubar } from '../src/libraries/brishstack/menubar/index.js';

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
const menus = () => all('[role="menu"]');
const focused = () => document.activeElement?.textContent;
const key = (name: string) =>
  (document.activeElement as HTMLElement).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
  );

const Actions = (props: { onSelect?: (event: Event) => void }) => {
  const [bold, setBold] = signal(false);
  const [size, setSize] = signal('s');
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item onSelect={props.onSelect}>Copy</DropdownMenu.Item>
        <DropdownMenu.Item disabled>Cut</DropdownMenu.Item>
        <DropdownMenu.Item>Paste</DropdownMenu.Item>
        <DropdownMenu.CheckboxItem checked={bold()} onCheckedChange={setBold}>
          Bold
        </DropdownMenu.CheckboxItem>
        <DropdownMenu.RadioGroup value={size()} onValueChange={setSize}>
          <DropdownMenu.RadioItem value="s">Small</DropdownMenu.RadioItem>
          <DropdownMenu.RadioItem value="l">Large</DropdownMenu.RadioItem>
        </DropdownMenu.RadioGroup>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.Item>Email</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

test('a dropdown opens with focus on its first item and is named by the trigger', () => {
  mount(() => <Actions />);
  const trigger = $('button');
  expect([trigger.getAttribute('aria-haspopup'), trigger.getAttribute('aria-expanded')]).toEqual(['menu', 'false']);
  trigger.click();
  expect(menus()).toHaveLength(1);
  expect(menus()[0]?.getAttribute('aria-labelledby')).toBe(trigger.id);
  expect(focused()).toBe('Copy');
});

test('arrows skip disabled items and wrap; typing jumps; Escape returns to the trigger', () => {
  mount(() => <Actions />);
  $('button').focus();
  key('ArrowDown');
  expect(focused()).toBe('Copy');
  key('ArrowDown');
  expect(focused()).toBe('Paste');
  key('End');
  expect(focused()).toBe('Share');
  key('ArrowDown');
  expect(focused()).toBe('Copy');
  key('p');
  expect(focused()).toBe('Paste');
  key('Escape');
  expect(menus()).toHaveLength(0);
  expect(document.activeElement).toBe($('button'));
});

test('ArrowUp on the trigger opens at the last item', () => {
  mount(() => <Actions />);
  $('button').focus();
  key('ArrowUp');
  expect(focused()).toBe('Share');
});

test('choosing an item runs onSelect and closes; preventDefault keeps it open', () => {
  const onSelect = vi.fn();
  mount(() => <Actions onSelect={onSelect} />);
  $('button').click();
  (document.activeElement as HTMLElement).click();
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(menus()).toHaveLength(0);
  dispose?.();
  host.remove();
  mount(() => <Actions onSelect={(event) => event.preventDefault()} />);
  $('button').click();
  (document.activeElement as HTMLElement).click();
  expect(menus()).toHaveLength(1);
});

test('checkbox and radio items report their state and stay readable on reopening', () => {
  mount(() => <Actions />);
  $('button').click();
  const item = (role: string, text: string) =>
    all(`[role="${role}"]`).find((el) => el.textContent === text) as HTMLElement;
  expect(item('menuitemcheckbox', 'Bold').getAttribute('aria-checked')).toBe('false');
  item('menuitemcheckbox', 'Bold').click();
  $('button').click();
  expect(item('menuitemcheckbox', 'Bold').getAttribute('aria-checked')).toBe('true');
  item('menuitemradio', 'Large').click();
  $('button').click();
  expect(item('menuitemradio', 'Large').getAttribute('aria-checked')).toBe('true');
  expect(item('menuitemradio', 'Small').getAttribute('aria-checked')).toBe('false');
});

test('a submenu opens with the right arrow and closes with the left', () => {
  mount(() => <Actions />);
  $('button').click();
  key('End');
  const share = document.activeElement as HTMLElement;
  expect([share.getAttribute('aria-haspopup'), share.getAttribute('aria-expanded')]).toEqual(['menu', 'false']);
  key('ArrowRight');
  expect(menus()).toHaveLength(2);
  expect(focused()).toBe('Email');
  key('ArrowLeft');
  expect(menus()).toHaveLength(1);
  expect(document.activeElement).toBe(share);
  key('ArrowRight');
  key('Escape');
  expect(menus()).toHaveLength(1);
  expect(document.activeElement).toBe(share);
});

test('a context menu opens on the context menu event and prevents the native one', () => {
  mount(() => (
    <ContextMenu.Root>
      <ContextMenu.Trigger>area</ContextMenu.Trigger>
      <ContextMenu.Content aria-label="Area">
        <ContextMenu.Item>Reload</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ));
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 30, clientY: 40 });
  $('div div, div > div').dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(menus()).toHaveLength(1);
  expect(focused()).toBe('Reload');
});

const Bar = () => (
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
);

test('a menubar has one tab stop; arrows move between menus, open or closed', () => {
  mount(() => <Bar />);
  const triggers = all('[role="menubar"] [role="menuitem"]');
  expect(triggers.map((t) => t.tabIndex)).toEqual([0, -1]);
  triggers[0]!.focus();
  key('ArrowRight');
  expect(focused()).toBe('Edit');
  expect(menus()).toHaveLength(0);
  key('ArrowDown');
  expect(focused()).toBe('Undo');
  key('ArrowRight');
  expect(focused()).toBe('New');
  expect(menus()).toHaveLength(1);
  key('ArrowLeft');
  expect(focused()).toBe('Undo');
  key('Escape');
  expect(menus()).toHaveLength(0);
  expect(focused()).toBe('Edit');
});
