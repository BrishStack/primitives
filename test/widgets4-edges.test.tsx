import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Avatar } from '../src/libraries/brishstack/avatar/index.js';
import { HoverCard } from '../src/libraries/brishstack/hover-card/index.js';
import { NavigationMenu } from '../src/libraries/brishstack/navigation-menu/index.js';
import { Pagination } from '../src/libraries/brishstack/pagination/index.js';
import { ScrollArea } from '../src/libraries/brishstack/scroll-area/index.js';
import { Splitter } from '../src/libraries/brishstack/splitter/index.js';
import { createToaster, Toast } from '../src/libraries/brishstack/toast/index.js';
import { Toolbar } from '../src/libraries/brishstack/toolbar/index.js';
import { TreeView } from '../src/libraries/brishstack/tree-view/index.js';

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
const $ = (s: string) => document.querySelector(s) as HTMLElement;
const key = (el: Element, name: string, more: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
  el.dispatchEvent(event);
  return event;
};
const pointer = (el: Element, type: string, init: PointerEventInit = {}) =>
  el.dispatchEvent(new PointerEvent(type, { bubbles: type !== 'pointerenter' && type !== 'pointerleave', ...init }));

test('parts used outside their root say so', () => {
  const orphans: (() => unknown)[] = [
    () => <Avatar.Fallback />,
    () => <HoverCard.Trigger />,
    () => <NavigationMenu.Trigger />,
    () => <Pagination.Next />,
    () => <Splitter.Handle />,
    () => <Toast.Close />,
    () => <Toast.Root toast={{ id: 'a', duration: 1 }} />,
    () => <Toolbar.Button />,
    () => <TreeView.Item value="a" label="a" />,
  ];
  for (const view of orphans) expect(() => mount(view)).toThrow(/@brishstack\/primitives/);
});

test('a toast shows its description; an urgent one is an alert; Escape closes; Infinity stays', () => {
  vi.useFakeTimers();
  const toaster = createToaster();
  mount(() => (
    <Toast.Viewport toaster={toaster} label="Notes">
      {(toast) => (
        <Toast.Root toast={toast}>
          <Toast.Description>{toast.description}</Toast.Description>
        </Toast.Root>
      )}
    </Toast.Viewport>
  ));
  toaster.add({ description: 'stays', duration: Number.POSITIVE_INFINITY });
  toaster.add({ description: 'default', urgent: true });
  toaster.pause();
  toaster.pause();
  vi.advanceTimersByTime(10_000);
  expect(all('li')).toHaveLength(2);
  expect($('[role="alert"]').textContent).toBe('default');
  toaster.resume();
  toaster.resume();
  vi.advanceTimersByTime(5000);
  expect(all('li').map((li) => li.textContent)).toEqual(['stays']);
  key($('li'), 'a');
  expect(all('li')).toHaveLength(1);
  key($('li'), 'Escape');
  expect(all('li')).toHaveLength(0);
});

test('a controlled menu follows its value; a touch pointer does not hover it open', () => {
  vi.useFakeTimers();
  const [value, setValue] = signal('');
  const onValueChange = vi.fn();
  mount(() => (
    <NavigationMenu.Root aria-label="Main" value={value()} onValueChange={onValueChange}>
      <NavigationMenu.List>
        <NavigationMenu.Item value="a">
          <NavigationMenu.Trigger>A</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Link href="#x">x</NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  ));
  const trigger = $('button');
  pointer(trigger, 'pointerenter', { pointerType: 'touch' });
  pointer(trigger, 'pointerleave', { pointerType: 'touch' });
  vi.advanceTimersByTime(1000);
  expect(onValueChange).not.toHaveBeenCalled();
  setValue('a');
  expect($('a').getAttribute('aria-current')).toBeNull();
  pointer($(`#${trigger.getAttribute('aria-controls')}`), 'pointerenter', { pointerType: 'mouse' });
  pointer($(`#${trigger.getAttribute('aria-controls')}`), 'pointerleave', { pointerType: 'mouse' });
  vi.advanceTimersByTime(300);
  expect(onValueChange).toHaveBeenLastCalledWith('');
  pointer(document.body, 'pointerdown');
  expect(onValueChange).toHaveBeenCalledTimes(2);
});

const Tree = (props: Record<string, unknown>) => (
  <TreeView.Root aria-label="T" {...props}>
    <TreeView.Item value="a" label="alpha">
      <TreeView.Item value="b" label="beta" />
    </TreeView.Item>
    <TreeView.Item value="c" label="gamma" />
  </TreeView.Root>
);
const item = (value: string) => $(`[data-value="${value}"]`);

test('a tree mirrors its arrows right to left, and ignores keys that are not its own', () => {
  mount(() => <Tree style="direction: rtl" />);
  const a = item('a');
  a.focus();
  key(a, 'ArrowLeft');
  expect(a.getAttribute('aria-expanded')).toBe('true');
  key(a, 'ArrowRight');
  expect(a.getAttribute('aria-expanded')).toBe('false');
  expect(key(a, 'ArrowDown', { ctrlKey: true }).defaultPrevented).toBe(false);
  expect(key($('[role="tree"]'), 'ArrowDown').defaultPrevented).toBe(false);
  expect(key(a, 'z').defaultPrevented).toBe(false);
  expect(key(a, ' ').defaultPrevented).toBe(true);
  expect(a.getAttribute('aria-selected')).toBe('true');
});

test('a controlled tree reports changes and stays put until told', () => {
  const onValueChange = vi.fn();
  const onExpandedChange = vi.fn();
  mount(() => <Tree value="c" expanded={[]} onValueChange={onValueChange} onExpandedChange={onExpandedChange} />);
  item('a').click();
  expect(onValueChange).toHaveBeenCalledWith('a');
  expect(onExpandedChange).toHaveBeenCalledWith(['a']);
  expect(item('b')).toBeNull();
  expect(item('c').getAttribute('aria-selected')).toBe('true');
});

test('a vertical splitter uses up and down, clamps, and Enter gives the size back', () => {
  const [size, setSize] = signal(40);
  mount(() => (
    <Splitter.Root orientation="vertical" size={size()} onSizeChange={setSize} step={5} style="height: 100px">
      <Splitter.Panel style="color: red">a</Splitter.Panel>
      <Splitter.Handle aria-label="h" />
      <Splitter.Panel>b</Splitter.Panel>
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  expect(handle.getAttribute('aria-orientation')).toBe('horizontal');
  key(handle, 'ArrowDown');
  expect(size()).toBe(45);
  key(handle, 'ArrowUp');
  key(handle, 'Enter');
  expect(size()).toBe(0);
  key(handle, 'Enter');
  expect(size()).toBe(40);
  expect(key(handle, 'x').defaultPrevented).toBe(false);
  pointer(handle, 'pointerdown', { button: 2, pointerId: 1 });
  pointer(handle, 'pointermove', { clientY: 90 });
  expect(size()).toBe(40);
});

test('a right-to-left splitter mirrors its arrows; Enter on a collapsed one opens it fully', () => {
  mount(() => (
    <Splitter.Root defaultSize={0} style="direction: rtl">
      <Splitter.Handle aria-label="h" style="direction: rtl" />
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  key(handle, 'ArrowLeft');
  expect(handle.getAttribute('aria-valuenow')).toBe('1');
  key(handle, 'ArrowRight');
  key(handle, 'Enter');
  expect(handle.getAttribute('aria-valuenow')).toBe('100');
});

test('an unnamed scroll area is not a region', () => {
  mount(() => <ScrollArea>x</ScrollArea>);
  expect($('[tabindex="0"]').getAttribute('role')).toBeNull();
});

test('a vertical toolbar turns its separator; a hover card takes its options and keeps your handlers', () => {
  vi.useFakeTimers();
  const onFocus = vi.fn();
  mount(() => (
    <>
      <Toolbar.Root orientation="vertical" loop={false} aria-label="v">
        <Toolbar.Button onFocus={onFocus}>a</Toolbar.Button>
        <Toolbar.Separator />
      </Toolbar.Root>
      <HoverCard.Root placement="top" offset={4} dir="rtl" defaultOpen>
        <HoverCard.Trigger href="#a" onFocus={onFocus}>
          t
        </HoverCard.Trigger>
        <HoverCard.Content>c</HoverCard.Content>
      </HoverCard.Root>
      <Avatar.Root>
        <Avatar.Image src="x" alt="x" style="width: 10px" />
      </Avatar.Root>
    </>
  ));
  expect($('[role="separator"]').getAttribute('aria-orientation')).not.toBe('vertical');
  expect($('[data-hover-card]').getAttribute('data-state')).toBe('open');
  expect($('img').getAttribute('style')).toContain('width: 10px');
  $('[role="toolbar"] button').focus();
  $('a').focus();
  expect(onFocus).toHaveBeenCalledTimes(2);
});
