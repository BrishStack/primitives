// The apps in the guide of each framework, and that of `any-library.md`, as a reader would start them.
import '@angular/compiler';
import { bootstrapApplication } from '@angular/platform-browser';
import { createElement as createPreact, render } from 'preact';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mount, unmount } from 'svelte';
import { createApp } from 'vue';
import { render as renderSolid } from '@solidjs/web';
import { createComponent } from 'solid-js';
import '../../docs/frameworks/app.css';
import '../../docs/frameworks/list.css';
import makeCore from '../../docs/frameworks/core.js';
import { App as AngularApp } from '../../docs/frameworks/angular.js';
import { App as AngularFirst } from '../../docs/frameworks/first/angular.js';
import { App as PreactFirst } from '../../docs/frameworks/first/preact.js';
import { App as ReactFirst } from '../../docs/frameworks/first/react.js';
import { App as PreactApp } from '../../docs/frameworks/preact.js';
import { App as ReactApp } from '../../docs/frameworks/react.js';
import { App as SolidFirst } from '../../docs/frameworks/first/solid.js';
import { App as SolidApp } from '../../docs/frameworks/solid.js';
import SvelteApp from '../../docs/frameworks/svelte/App.svelte';
import SvelteFirst from '../../docs/frameworks/svelte/first/App.svelte';
import VueApp from '../../docs/frameworks/vue/App.vue';
import VueFirst from '../../docs/frameworks/vue/first/App.vue';

type Start = (host: HTMLElement) => () => void;
const react =
  (app: typeof ReactApp): Start =>
  (host) => {
    const root = createRoot(host);
    root.render(createElement(app));
    return () => root.unmount();
  };
const preact =
  (app: typeof PreactApp): Start =>
  (host) => {
    render(createPreact(app, null), host);
    return () => render(null, host);
  };
const vue =
  (app: typeof VueApp): Start =>
  (host) => {
    const made = createApp(app);
    made.mount(host);
    return () => made.unmount();
  };
const solid =
  (app: typeof SolidApp): Start =>
  (host) =>
    renderSolid(() => createComponent(app, {}), host);
const svelte =
  (app: typeof SvelteApp): Start =>
  (host) => {
    const made = mount(app, { target: host });
    return () => void unmount(made);
  };
const angular =
  (app: typeof AngularApp | typeof AngularFirst): Start =>
  (host) => {
    host.append(document.createElement('app-root'));
    const made = bootstrapApplication(app);
    return () => void made.then((app) => app.destroy());
  };

let stop = () => {};
const said: unknown[] = [];
const open = (start: Start) => {
  said.length = 0;
  for (const kind of ['warn', 'error'] as const)
    vi.spyOn(console, kind).mockImplementation((...all) => void said.push(...all));
  stop = start(document.body.appendChild(document.createElement('main')));
};
afterEach(() => {
  stop();
  stop = () => {};
  document.body.textContent = '';
  vi.restoreAllMocks();
  expect(said).toEqual([]);
});
const button = (text: string) =>
  [...document.querySelectorAll('button')].find((each) => each.textContent?.trim() === text)!;
const window = () => document.querySelector<HTMLElement>('[role="dialog"]');

test.each<[string, Start]>([
  ['React', react(ReactFirst)],
  ['Preact', preact(PreactFirst)],
  ['Vue', vue(VueFirst)],
  ['Solid', solid(SolidFirst)],
  ['Svelte', svelte(SvelteFirst)],
  ['Angular', angular(AngularFirst)],
])('the first app for %s', async (_, start) => {
  open(start);
  await expect.poll(() => button('Send the order')).toBeTruthy();
  await userEvent.click(button('Send the order'));
  await expect.poll(() => window()?.contains(document.activeElement)).toBe(true);
  const box = window()!.getBoundingClientRect();
  expect(Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2)).toBeLessThan(2);
  await userEvent.click(button('Send'));
  await expect.poll(window).toBeNull();
  expect(document.activeElement).toBe(button('Send the order'));
});

test.each<[string, Start]>([
  ['React', react(ReactApp)],
  ['Preact', preact(PreactApp)],
  ['Vue', vue(VueApp)],
  ['Solid', solid(SolidApp)],
  ['Svelte', svelte(SvelteApp)],
  ['Angular', angular(AngularApp)],
])('the app with a form for %s', async (_, start) => {
  open(start);
  await expect.poll(() => button('Order tea')).toBeTruthy();
  await userEvent.click(button('Order tea'));
  await expect.poll(window).toBeTruthy();
  await userEvent.click(button('Assam'));
  await expect.poll(() => document.querySelector('.list')?.checkVisibility()).toBe(true);
  await userEvent.click([...document.querySelectorAll('.list [role="option"]')][1]!);
  await userEvent.click(document.querySelector('.switch')!);
  await userEvent.click(button('Order'));
  await expect.poll(() => document.querySelector('main p')!.textContent).toBe('sencha, as a gift');
  await expect.poll(window).toBeNull();
});

test('the example without a framework', async () => {
  open((host) => {
    host.append(makeCore());
    return () => {};
  });
  const text = document.querySelector('main p')!;
  expect(text.checkVisibility()).toBe(false);
  await userEvent.click(button('More about Assam'));
  expect(text.checkVisibility()).toBe(true);
  expect(button('Less about Assam').getAttribute('aria-expanded')).toBe('true');
});
