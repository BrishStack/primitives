import { expect, test } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { Dialog, Select, Tabs } from '../../src/libraries/vue/index.js';

test('on a server, the parts for Vue give their HTML, and nothing that belongs to the browser', async () => {
  const html = await renderToString(
    createSSRApp(() => [
      h(Dialog.Root, { defaultOpen: true }, () => [
        h(Dialog.Trigger, null, () => 'Open'),
        h(Dialog.Content, null, () => 'inside'),
      ]),
      h(Tabs.Root, { defaultValue: 'b' }, () => [
        h(Tabs.List, null, () => [
          h(Tabs.Trigger, { value: 'a' }, () => 'A'),
          h(Tabs.Trigger, { value: 'b' }, () => 'B'),
        ]),
        h(Tabs.Content, { value: 'b' }, () => 'Panel B'),
      ]),
      h(Select.Root, { name: 'size', defaultValue: 'm' }, () => h(Select.Trigger, null, () => h(Select.Value))),
    ]),
  );
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).not.toContain('inside');
  expect(html).toContain('Panel B');
  expect(html).toMatch(/aria-selected="true"[^>]*>B</);
  expect(html).toMatch(/<input[^>]*name="size"[^>]*value="m"/);
});
