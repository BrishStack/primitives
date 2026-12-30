import { Activity, act, createElement as h, useState } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server.browser';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Dialog, Select, Tabs } from '../../../src/libraries/react/index.js';

// What only React does: it uses an element again for something else, hides a part of the page, and takes over a
// server's HTML.
let host: HTMLElement;
let root: Root | undefined;
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  host.remove();
});
const show = (element: Parameters<Root['render']>[0]) =>
  act(() => {
    root ??= createRoot(host);
    root.render(element);
  });
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;

test('a tab that is used again for another value is that other tab', () => {
  const Demo = ({ names }: { names: string[] }) =>
    h(
      Tabs.Root,
      { defaultValue: 'a' },
      h(Tabs.List, null, ...names.map((name, at) => h(Tabs.Trigger, { key: at, value: name }, name))),
      ...names.map((name, at) => h(Tabs.Content, { key: at, value: name }, `Panel ${name}`)),
    );
  show(h(Demo, { names: ['a', 'b'] }));
  show(h(Demo, { names: ['x', 'a'] }));
  expect($('[role="tabpanel"]').textContent).toBe('Panel a');
  expect($('[aria-selected="true"]').textContent).toBe('a');
  act(() => $('[role="tab"]').click());
  expect($('[role="tabpanel"]').textContent).toBe('Panel x');
  expect([...document.querySelectorAll<HTMLElement>('[role="tab"]')].map((tab) => tab.tabIndex)).toEqual([0, -1]);
});

test('hidden and shown again, it still works', async () => {
  const Demo = ({ mode }: { mode: 'visible' | 'hidden' }) =>
    h(Activity, {
      mode,
      children: h(
        Dialog.Root,
        null,
        h(Dialog.Trigger, { id: 'open' }, 'Open'),
        h(Dialog.Content, { id: 'box' }, h(Dialog.Title, null, 'T')),
      ),
    });
  show(h(Demo, { mode: 'visible' }));
  await act(async () => $('#open').click());
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  await act(async () => root!.render(h(Demo, { mode: 'hidden' })));
  await vi.waitFor(() => expect(document.querySelector('[inert]')).toBeNull());
  await act(async () => root!.render(h(Demo, { mode: 'visible' })));
  if (!document.querySelector('[role="dialog"]')) await act(async () => $('#open').click());
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  await act(async () =>
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
  );
  await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
});

test('it takes over the HTML of a server without a word', async () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => {});
  const Demo = () => {
    const [size, setSize] = useState('m');
    return h(
      'main',
      null,
      h(
        Dialog.Root,
        { defaultOpen: true },
        h(Dialog.Trigger, null, 'O'),
        h(Dialog.Content, null, h(Dialog.Title, null, 'T')),
      ),
      h(
        Select.Root,
        { name: 'size', value: size, onValueChange: setSize },
        h(Select.Trigger, { id: 'size' }, h(Select.Value, null)),
        h(Select.Content, null, h(Select.Item, { value: 'm' }, 'Medium')),
      ),
    );
  };
  host.innerHTML = renderToString(h(Demo));
  await act(async () => {
    root = hydrateRoot(host, h(Demo));
  });
  expect($('#size').textContent).toBe('Medium');
  expect($('[role="dialog"]').contains(document.activeElement)).toBe(true);
  expect(said.mock.calls).toEqual([]);
  said.mockRestore();
});
