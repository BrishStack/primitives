import '@angular/compiler';
import { type ApplicationRef, Component, signal } from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import * as server from 'server:angular';
import { afterEach, expect, test, vi } from 'vitest';
import * as ui from '../../../src/libraries/angular/index.js';

// What only Angular does: `[(open)]`, attributes without a value, stars, templates, injection, and its own HTML of a
// server, where our attributes are among those of the user.
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const until = (check: () => void) => vi.waitFor(check, { timeout: 3000, interval: 10 });
const groups = Object.values(ui).filter((each) => Array.isArray(each));
let app: ApplicationRef | undefined;
let count = 0;
const make = (template: string, state: object, own: typeof server.half = { ui } as never) =>
  (own.core?.Component ?? Component)({
    selector: `test-app, only-${++count}`,
    imports: Object.values(own.parts ?? ui).filter((each) => Array.isArray(each)) as typeof groups,
    template,
  })(
    class {
      constructor() {
        Object.assign(this, state);
      }
    },
  );
const show = async (template: string, state: object = {}) => {
  document.body.append(document.createElement('test-app'));
  app = await bootstrapApplication(make(template, state));
};
afterEach(() => {
  app?.destroy();
  app = undefined;
  document.body.textContent = '';
  vi.restoreAllMocks();
});

test('[(value)] goes both ways', async () => {
  const state = { on: signal(false), size: signal('s'), open: signal(false) };
  await show(
    `<button bsCheckbox [(checked)]="on" id="on"></button>
     <div bsRadioGroup [(value)]="size"><button bsRadioGroupItem value="s"></button><button bsRadioGroupItem value="m" id="m"></button></div>
     <ng-container bsDialog [(open)]="open"><div *bsDialogContent><h2 bsDialogTitle>T</h2><button bsDialogClose id="x">x</button></div></ng-container>`,
    state,
  );
  $('#on').click();
  $('#m').click();
  expect([state.on(), state.size()]).toEqual([true, 'm']);
  await until(() => expect($('#on').getAttribute('aria-checked')).toBe('true'));
  state.on.set(false);
  state.open.set(true);
  await until(() => expect($('[role="dialog"]')).toBeTruthy());
  expect($('#on').getAttribute('aria-checked')).toBe('false');
  $('#x').click();
  await until(() => expect($('[role="dialog"]')).toBeNull());
  expect(state.open()).toBe(false);
});

test('an attribute without a value is true, a number may be text, and a text may be empty', async () => {
  await show(
    `<ng-container bsDialog defaultOpen><div *bsDialogContent id="d"><h2 bsDialogTitle>T</h2></div></ng-container>
     <div bsProgress value="3" max="4"></div>
     <div bsTabs defaultValue=""><div bsTabsList><button bsTabsTrigger value="">None</button><button bsTabsTrigger value="b" disabled>B</button></div></div>`,
  );
  await until(() => expect($('[role="dialog"]')).toBeTruthy());
  expect($('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('3');
  expect($('[role="tab"]').getAttribute('aria-selected')).toBe('true');
  expect(document.querySelectorAll('[role="tab"]')[1]!.matches(':disabled')).toBe(true);
});

test('a part that is used again for another item is that other item', async () => {
  const names = signal(['a', 'b']);
  await show(
    `<div bsTabs defaultValue="a"><div bsTabsList>@for (name of names(); track $index) {<button bsTabsTrigger [value]="name">{{ name }}</button>}</div>
     @for (name of names(); track $index) {<div *bsTabsContent="name">Panel {{ name }}</div>}</div>`,
    { names },
  );
  names.set(['x', 'a']);
  await until(() => expect($('[role="tab"]').textContent).toBe('x'));
  await until(() => expect($('[role="tabpanel"]').textContent).toBe('Panel a'));
  expect($('[aria-selected="true"]').textContent).toBe('a');
  $('[role="tab"]').click();
  await until(() => expect($('[role="tabpanel"]').textContent).toBe('Panel x'));
});

test('a template for what comes before a tree item, and the language around', async () => {
  await show(
    `<div bsTreeView aria-label="Files"><div bsTreeViewItem value="a" label="a" [before]="star"></div></div>
     <ng-template #star><b>*</b></ng-template>
     <div bsDirection dir="rtl" locale="ar-EG"><div bsCalendar id="c"><div bsCalendarHeading></div></div></div>`,
  );
  expect($('[role="treeitem"] b').textContent).toBe('*');
  expect($('#c').textContent).toMatch(/[\u0600-\u06ff]/);
  expect($('[bsDirection]').getAttribute('dir')).toBe('rtl');
});

test('it says when a star is missing, and when a part is outside', async () => {
  const said: string[] = [];
  vi.spyOn(console, 'error').mockImplementation((...all) => void said.push(all.join(' ')));
  await show('<ng-container bsDialog><div bsDialogContent></div></ng-container>').catch((error) =>
    said.push(`${error}`),
  );
  expect(said.join()).toContain('write a star: *bsDialogContent');
  document.body.textContent = '';
  await show('<button bsDialogClose>x</button>').catch((error) => said.push(`${error}`));
  expect(said.join()).toContain('a Dialog part must be used inside <Dialog.Root>');
});

test('after a server, what the user wrote is still theirs, and the rest is ours', async () => {
  const template = `<div bsSlider [defaultValue]="[20]" id="s"><div bsSliderTrack><div bsSliderRange></div></div><span bsSliderThumb style="color: red" aria-label="Low"></span></div>
    <ng-container bsDialog><button bsDialogTrigger id="mine">Open</button><button bsDialogTrigger class="other">Too</button></ng-container>`;
  const page = await server.draw(make(template, {}, server.half));
  expect(page).toContain('aria-expanded="false"');
  document.body.innerHTML = /<body[^>]*>([\s\S]*)<\/body>/.exec(page)![1]!;
  const button = $('#mine');
  app = await bootstrapApplication(make(template, {}), { providers: [provideClientHydration()] });
  expect($('#mine')).toBe(button);
  expect($('[data-bs-own]')).toBeNull();
  const thumb = $('[role="slider"]');
  expect(thumb.style.color).toBe('red');
  thumb.focus();
  thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await until(() => expect(thumb.getAttribute('style')).toContain('21%'));
});
