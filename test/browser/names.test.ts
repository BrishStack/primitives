import { render } from '@solidjs/web';
import { createComponent } from 'solid-js';
import { mount, unmount } from 'svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { Names as Solid } from '../libraries/names.solid.js';
import Svelte from '../libraries/svelte/Names.svelte';

// The tests of React, Vue and Angular have this too, in their own words.
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
let stop = () => {};
afterEach(() => {
  stop();
  document.body.textContent = '';
});

test.each<[string, (host: HTMLElement) => () => void]>([
  ['Solid', (host) => render(() => createComponent(Solid, {}), host)],
  [
    'Svelte',
    (host) => {
      const app = mount(Svelte, { target: host });
      return () => void unmount(app);
    },
  ],
])('%s: a part that is used again for another item is that other item', async (_, start) => {
  stop = start(document.body.appendChild(document.createElement('div')));
  $('#change').click();
  await vi.waitFor(() => expect($('[role="tab"]').textContent).toBe('x'));
  await vi.waitFor(() => expect($('[role="tabpanel"]').textContent).toBe('Panel a'));
  expect($('[aria-selected="true"]').textContent).toBe('a');
  $('[role="tab"]').click();
  await vi.waitFor(() => expect($('[role="tabpanel"]').textContent).toBe('Panel x'));
  expect($('[aria-selected="true"]').textContent).toBe('x');
});
