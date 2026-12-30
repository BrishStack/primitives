import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Dialog, Select, Tabs } from '../../src/libraries/react/index.js';

test('on a server, the parts for React give their HTML, and nothing that belongs to the browser', () => {
  const html = renderToString(
    h(
      'main',
      null,
      h(Dialog.Root, { defaultOpen: true }, h(Dialog.Trigger, null, 'Open'), h(Dialog.Content, null, 'inside')),
      h(
        Tabs.Root,
        { defaultValue: 'b' },
        h(Tabs.List, null, h(Tabs.Trigger, { value: 'a' }, 'A'), h(Tabs.Trigger, { value: 'b' }, 'B')),
        h(Tabs.Content, { value: 'b' }, 'Panel B'),
      ),
      h(Select.Root, { name: 'size', defaultValue: 'm' }, h(Select.Trigger, null, h(Select.Value, {}))),
    ),
  );
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).not.toContain('inside');
  expect(html).toContain('Panel B');
  expect(html).toMatch(/aria-selected="true"[^>]*>B</);
  expect(html).toMatch(/<input[^>]*name="size"[^>]*value="m"/);
});
