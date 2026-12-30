import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { createRoot } from '@brishstack/signals';
import { createNavigationMenu, NavigationMenu } from '../src/libraries/brishstack/navigation-menu/index.js';
import { ScrollArea } from '../src/libraries/brishstack/scroll-area/index.js';
import { createSplitter, Splitter } from '../src/libraries/brishstack/splitter/index.js';
import { createToaster, Toast } from '../src/libraries/brishstack/toast/index.js';
import { createTreeView, TreeView } from '../src/libraries/brishstack/tree-view/index.js';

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
const key = (el: Element, name: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));

const Toasts = (props: { toaster: ReturnType<typeof createToaster> }) => (
  <Toast.Viewport toaster={props.toaster} label="Notifications">
    {(toast) => (
      <Toast.Root toast={toast}>
        <Toast.Title>{toast.title}</Toast.Title>
        <Toast.Close aria-label="Dismiss">x</Toast.Close>
      </Toast.Root>
    )}
  </Toast.Viewport>
);

test('toasts appear, are announced, leave after their time, and can be closed', () => {
  vi.useFakeTimers();
  const toaster = createToaster({ duration: 1000, max: 2 });
  mount(() => <Toasts toaster={toaster} />);
  const region = $('[role="region"]');
  expect(region.getAttribute('aria-label')).toBe('Notifications');
  expect($('ol').getAttribute('aria-live')).toBe('polite');
  toaster.add({ title: 'Saved' });
  toaster.add({ title: 'Sent', duration: 5000 });
  toaster.add({ title: 'Third' });
  const titles = () => all('li').map((li) => li.querySelector('div > div')?.textContent);
  expect(titles()).toEqual(['Sent', 'Third']);
  vi.advanceTimersByTime(1000);
  expect(titles()).toEqual(['Sent']);
  $('button').click();
  expect(titles()).toEqual([]);
});

test('a toast does not leave while you are on the list, and an urgent one is an alert', () => {
  vi.useFakeTimers();
  const toaster = createToaster({ duration: 1000 });
  mount(() => <Toasts toaster={toaster} />);
  toaster.add({ title: 'Failed', urgent: true });
  expect($('li > [role="alert"]').textContent).toBe('Failedx');
  $('ol').dispatchEvent(new PointerEvent('pointerenter'));
  vi.advanceTimersByTime(5000);
  expect(all('li')).toHaveLength(1);
  $('ol').dispatchEvent(new PointerEvent('pointerleave'));
  vi.advanceTimersByTime(1000);
  expect(all('li')).toHaveLength(0);
});

test('a navigation menu is a nav of links and disclosure buttons; one panel at a time', () => {
  mount(() => (
    <NavigationMenu.Root aria-label="Main">
      <NavigationMenu.List>
        <NavigationMenu.Item value="products">
          <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <a href="#a">Alpha</a>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item value="docs">
          <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <a href="#g">Guide</a>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Link href="#price" active>
            Pricing
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  ));
  const [products, docs] = all('button') as [HTMLElement, HTMLElement];
  expect($('nav').getAttribute('aria-label')).toBe('Main');
  expect($('a[href="#price"]').getAttribute('aria-current')).toBe('page');
  products.click();
  expect(products.getAttribute('aria-expanded')).toBe('true');
  expect(host.textContent).toContain('Alpha');
  docs.click();
  expect(host.textContent).not.toContain('Alpha');
  expect(host.textContent).toContain('Guide');
  docs.focus();
  key(docs, 'Escape');
  expect(docs.getAttribute('aria-expanded')).toBe('false');
});

const Tree = (props: { onSelect?: (v: string) => void }) => (
  <TreeView.Root aria-label="Files" onValueChange={props.onSelect}>
    <TreeView.Item value="src" label="src">
      <TreeView.Item value="a" label="a.ts" />
      <TreeView.Item value="lib" label="lib">
        <TreeView.Item value="b" label="b.ts" />
      </TreeView.Item>
    </TreeView.Item>
    <TreeView.Item value="readme" label="readme" />
  </TreeView.Root>
);
const labels = () => all('[role="treeitem"]').map((i) => i.querySelector('[data-tree-label]')?.textContent);
const current = () => document.activeElement?.querySelector('[data-tree-label]')?.textContent;

test('a tree opens, closes and walks with the arrows, and selects with Enter', () => {
  const onSelect = vi.fn();
  mount(() => <Tree onSelect={onSelect} />);
  expect($('[role="tree"]').getAttribute('aria-label')).toBe('Files');
  expect(labels()).toEqual(['src', 'readme']);
  const src = all('[role="treeitem"]')[0]!;
  expect([src.tabIndex, src.getAttribute('aria-expanded')]).toEqual([0, 'false']);
  src.focus();
  key(src, 'ArrowRight');
  expect(labels()).toEqual(['src', 'a.ts', 'lib', 'readme']);
  key(document.activeElement!, 'ArrowRight');
  expect(current()).toBe('a.ts');
  key(document.activeElement!, 'ArrowDown');
  key(document.activeElement!, 'ArrowRight');
  expect(labels()).toEqual(['src', 'a.ts', 'lib', 'b.ts', 'readme']);
  key(document.activeElement!, 'ArrowLeft');
  expect(labels()).toEqual(['src', 'a.ts', 'lib', 'readme']);
  key(document.activeElement!, 'ArrowLeft');
  expect(current()).toBe('src');
  key(document.activeElement!, 'End');
  expect(current()).toBe('readme');
  expect(document.activeElement?.hasAttribute('aria-expanded')).toBe(false);
  key(document.activeElement!, 'Enter');
  expect(onSelect).toHaveBeenLastCalledWith('readme');
  expect(document.activeElement?.getAttribute('aria-selected')).toBe('true');
  key(document.activeElement!, 's');
  expect(current()).toBe('src');
});

test('a scroll area is a focusable, named region only when you name it', () => {
  mount(() => <ScrollArea aria-label="Terms">text</ScrollArea>);
  const el = $('[role="region"]');
  expect([el.tabIndex, el.getAttribute('aria-label')]).toEqual([0, 'Terms']);
  expect(el.style.overflow).toBe('auto');
});

test('splitter sizes stay within their limits and add up', () => {
  const api = createSplitter({ defaultSize: 30, min: 20, max: 70, step: 5 });
  expect(api.size()).toBe(30);
  api.setSize(5);
  expect(api.size()).toBe(20);
  api.setSize(99);
  expect(api.size()).toBe(70);
});

test('the splitter handle is a separator moved by keys, and Enter collapses and restores', () => {
  const onSizeChange = vi.fn();
  mount(() => (
    <Splitter.Root defaultSize={40} min={10} max={90} step={10} onSizeChange={onSizeChange}>
      <Splitter.Panel>a</Splitter.Panel>
      <Splitter.Handle aria-label="Resize" />
      <Splitter.Panel>b</Splitter.Panel>
    </Splitter.Root>
  ));
  const handle = $('[role="separator"]');
  const now = () => handle.getAttribute('aria-valuenow');
  expect([handle.tabIndex, now(), handle.getAttribute('aria-orientation')]).toEqual([0, '40', 'vertical']);
  key(handle, 'ArrowRight');
  expect(now()).toBe('50');
  key(handle, 'Home');
  expect(now()).toBe('10');
  key(handle, 'End');
  expect(now()).toBe('90');
  key(handle, 'Enter');
  expect(now()).toBe('10');
  key(handle, 'Enter');
  expect(now()).toBe('90');
  expect(onSizeChange).toHaveBeenLastCalledWith(90);
});

test('a tree stays reachable by Tab when the selected item is inside a closed branch', async () => {
  mount(() => (
    <TreeView.Root aria-label="Files" defaultValue="deep">
      <TreeView.Item value="a" label="a">
        <TreeView.Item value="deep" label="deep" />
      </TreeView.Item>
    </TreeView.Root>
  ));
  await Promise.resolve();
  expect($('[role="treeitem"]').tabIndex).toBe(0);
});

test('closing the last toast does not leave later ones paused', () => {
  vi.useFakeTimers();
  const toaster = createToaster({ duration: 1000 });
  mount(() => <Toasts toaster={toaster} />);
  toaster.add({ title: 'First' });
  $('ol').dispatchEvent(new PointerEvent('pointerenter'));
  $('button').click();
  toaster.add({ title: 'Second' });
  vi.advanceTimersByTime(1000);
  expect(all('li')).toHaveLength(0);
});

test('clicking a trigger that hover just opened keeps the panel open', () => {
  vi.useFakeTimers();
  mount(() => (
    <NavigationMenu.Root aria-label="Main">
      <NavigationMenu.List>
        <NavigationMenu.Item value="a">
          <NavigationMenu.Trigger>A</NavigationMenu.Trigger>
          <NavigationMenu.Content>panel</NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  ));
  const trigger = $('button');
  trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  vi.advanceTimersByTime(200);
  trigger.click();
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  trigger.click();
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
});

test('the menu and tree state work without the parts', () => {
  const onValueChange = vi.fn();
  createRoot((done) => {
    const menu = createNavigationMenu({ onValueChange });
    menu.setOpen('a');
    expect(menu.open()).toBe('a');
    menu.setOpen(undefined);
    expect(menu.open()).toBeUndefined();
    expect(onValueChange.mock.calls).toEqual([['a'], ['']]);
    const tree = createTreeView({ defaultExpanded: ['src'] });
    expect(tree.expanded('src')).toBe(true);
    tree.setExpanded('src', false);
    tree.select('readme');
    expect([tree.expanded('src'), tree.selected()]).toEqual([false, 'readme']);
    done();
  });
});

test('TreeView: `before` shows beside the label, and is no part of the name or of typing to find', () => {
  mount(() => (
    <TreeView.Root aria-label="Files">
      <TreeView.Item value="a" label="assam" before={<i>x</i>} />
      <TreeView.Item value="m" label="mint" />
    </TreeView.Root>
  ));
  const item = document.querySelector('[role=treeitem]') as HTMLElement;
  expect(item.querySelector('[data-tree-row] > i')).not.toBeNull();
  expect(item.querySelector('[data-tree-label]')?.textContent).toBe('assam');
  expect(item.getAttribute('aria-label')).toBe('assam');
});

test('a navigation menu can start with a panel open', () => {
  mount(() => (
    <NavigationMenu.Root aria-label="Main" defaultValue="docs">
      <NavigationMenu.List>
        <NavigationMenu.Item value="docs">
          <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <a href="#g">Guide</a>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  ));
  const docs = $('button');
  expect(docs.getAttribute('aria-expanded')).toBe('true');
  expect(host.textContent).toContain('Guide');
  expect($('nav').hasAttribute('defaultvalue')).toBe(false);
  docs.click();
  expect(docs.getAttribute('aria-expanded')).toBe('false');
});
