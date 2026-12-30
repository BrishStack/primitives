import { afterEach, expect, test, vi } from 'vitest';
import { type App, compile, createApp, KeepAlive, nextTick, ref } from 'vue';
import { Checkbox, Dialog, RadioGroup, Tabs, Toggle, TreeView } from '../../../src/libraries/vue/index.js';

// What only Vue does: `v-model`, names with dashes, attributes without a value, slots, components used again, and pages
// that are kept.
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
let app: App | undefined;
const show = (template: string, state: object = {}, components: Record<string, object> = {}) => {
  const all = { Checkbox, Dialog, RadioGroup, Tabs, TreeView };
  const named = Object.entries(all).flatMap(([name, parts]) =>
    Object.entries(parts).map(([part, it]) => [`${name}.${part}`, it as object]),
  );
  app = createApp({
    components: { ...Object.fromEntries(named), Toggle, KeepAlive, ...components },
    setup: () => state,
    render: compile(template),
  });
  app.mount(document.body.appendChild(document.createElement('div')));
};
afterEach(() => {
  app?.unmount();
  document.body.textContent = '';
});

test('v-model, with a name and without', async () => {
  const state = { on: ref(false), size: ref('s'), open: ref(false), pressed: ref(true) };
  show(
    `<Checkbox.Root v-model="on" id="on" />
     <Toggle v-model="pressed" id="toggle" />
     <RadioGroup.Root v-model:value="size"><RadioGroup.Item value="s" /><RadioGroup.Item value="m" id="m" /></RadioGroup.Root>
     <Dialog.Root v-model:open="open"><Dialog.Content><Dialog.Title>T</Dialog.Title><Dialog.Close id="x">x</Dialog.Close></Dialog.Content></Dialog.Root>`,
    state,
  );
  $('#on').click();
  $('#toggle').click();
  $('#m').click();
  await nextTick();
  expect([state.on.value, state.pressed.value, state.size.value]).toEqual([true, false, 'm']);
  expect($('#on').getAttribute('aria-checked')).toBe('true');
  state.on.value = false;
  state.open.value = true;
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeTruthy());
  expect($('#on').getAttribute('aria-checked')).toBe('false');
  $('#x').click();
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeNull());
  expect(state.open.value).toBe(false);
});

test('an attribute without a value is true, and a text may be empty', async () => {
  show(
    `<Dialog.Root default-open><Dialog.Content id="d"><Dialog.Title>T</Dialog.Title></Dialog.Content></Dialog.Root>
     <Tabs.Root default-value=""><Tabs.List><Tabs.Trigger value="">None</Tabs.Trigger><Tabs.Trigger value="b" disabled>B</Tabs.Trigger></Tabs.List></Tabs.Root>`,
  );
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeTruthy());
  expect($('[role="tab"]').getAttribute('aria-selected')).toBe('true');
  expect(document.querySelectorAll('[role="tab"]')[1]!.matches(':disabled')).toBe(true);
});

test('`as` takes a component of yours, and a slot has a name', async () => {
  const Mine = { props: ['tone'], render: compile('<button class="mine" :data-tone="tone"><slot /></button>') };
  show(
    `<Dialog.Root><Dialog.Trigger :as="Mine" tone="soft">Open</Dialog.Trigger><Dialog.Content><Dialog.Title>T</Dialog.Title></Dialog.Content></Dialog.Root>
     <TreeView.Root aria-label="Files"><TreeView.Item value="a" label="a"><template #before><b>*</b></template></TreeView.Item></TreeView.Root>`,
    { Mine },
  );
  expect($('.mine').dataset.tone).toBe('soft');
  $('.mine').click();
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeTruthy());
  expect($('[role="treeitem"] b').textContent).toBe('*');
});

test('a part that is used again for another item is that other item', async () => {
  const names = ref(['a', 'b']);
  show(
    `<Tabs.Root default-value="a"><Tabs.List><Tabs.Trigger v-for="(name, at) in names" :key="at" :value="name">{{ name }}</Tabs.Trigger></Tabs.List>
     <Tabs.Content v-for="(name, at) in names" :key="at" :value="name">Panel {{ name }}</Tabs.Content></Tabs.Root>`,
    { names },
  );
  names.value = ['x', 'a'];
  await nextTick();
  await vi.waitFor(() => expect($('[role="tabpanel"]').textContent).toBe('Panel a'));
  expect($('[aria-selected="true"]').textContent).toBe('a');
  $('[role="tab"]').click();
  await vi.waitFor(() => expect($('[role="tabpanel"]').textContent).toBe('Panel x'));
});

test('a page that is kept and shown again still works', async () => {
  const at = ref('one');
  const One = {
    components: {
      'Dialog.Root': Dialog.Root,
      'Dialog.Trigger': Dialog.Trigger,
      'Dialog.Content': Dialog.Content,
      'Dialog.Title': Dialog.Title,
    },
    render: compile(
      '<main><Dialog.Root><Dialog.Trigger id="open">Open</Dialog.Trigger><Dialog.Content><Dialog.Title>T</Dialog.Title></Dialog.Content></Dialog.Root></main>',
    ),
  };
  show('<KeepAlive><component :is="at" /></KeepAlive>', { at }, { one: One, two: { render: () => 'two' } });
  $('#open').click();
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeTruthy());
  at.value = 'two';
  await nextTick();
  await vi.waitFor(() => expect(document.querySelector('[inert]')).toBeNull());
  expect($('[role="dialog"]')).toBeNull();
  at.value = 'one';
  await nextTick();
  if (!$('[role="dialog"]')) $('#open').click();
  await vi.waitFor(() => expect($('[role="dialog"]')).toBeTruthy());
});
