import { render as renderSolid } from '@solidjs/web';
import { h as p, render as renderPreact } from 'preact';
import { useState as useStateP } from 'preact/hooks';
import { createElement as r, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createComponent, createSignal } from 'solid-js';
import { mount, unmount } from 'svelte';
import { expect, test, vi } from 'vitest';
import { createApp, h as v, ref } from 'vue';
import * as preact from '../../../src/libraries/preact/index.js';
import * as react from '../../../src/libraries/react/index.js';
import * as solid from '../../../src/libraries/solid/index.js';
import * as vue from '../../../src/libraries/vue/index.js';
import Ways from '../../libraries/svelte/Ways.svelte';

// Each draws `useDirection()` on its own, then inside of a provider that a button turns from rtl to ltr.
const draw: Record<string, (host: HTMLElement) => () => void> = {
  react(host) {
    const Way = () => r('i', null, react.useDirection());
    const App = () => {
      const [isTurned, set] = useState(false);
      return r(
        'div',
        null,
        r(Way),
        r(react.DirectionProvider, { dir: isTurned ? 'ltr' : 'rtl' }, r(Way)),
        r('button', { type: 'button', onClick: () => set(true) }),
      );
    };
    const root = createRoot(host);
    root.render(r(App));
    return () => root.unmount();
  },
  preact(host) {
    const Way = () => p('i', null, preact.useDirection());
    const App = () => {
      const [isTurned, set] = useStateP(false);
      return p(
        'div',
        null,
        p(Way, null),
        p(preact.DirectionProvider, { dir: isTurned ? 'ltr' : 'rtl' }, p(Way, null)),
        p('button', { onClick: () => set(true) }),
      );
    };
    renderPreact(p(App, null), host);
    return () => renderPreact(null, host);
  },
  vue(host) {
    const Way = {
      setup: () =>
        (
          (way) => () =>
            v('i', way())
        )(vue.useDirection()),
    };
    const isTurned = ref(false);
    const app = createApp(() => [
      v(Way),
      v(vue.DirectionProvider, { dir: isTurned.value ? 'ltr' : 'rtl' }, { default: () => v(Way) }),
      v('button', { onClick: () => (isTurned.value = true) }),
    ]);
    app.mount(host);
    return () => app.unmount();
  },
  solid(host) {
    const Way = () => {
      const way = solid.useDirection();
      return [way] as never;
    };
    const [dir, setDir] = createSignal<'rtl' | 'ltr'>('rtl');
    const box = (tag: string) => host.appendChild(document.createElement(tag));
    const stops = [
      renderSolid(() => createComponent(Way, {}), box('i')),
      renderSolid(
        () =>
          createComponent(solid.DirectionProvider, {
            get dir() {
              return dir();
            },
            get children() {
              return createComponent(Way, {});
            },
          }),
        box('i'),
      ),
    ];
    box('button').onclick = () => setDir('ltr');
    return () => {
      for (const stop of stops) stop();
    };
  },
  svelte(host) {
    const app = mount(Ways, { target: host });
    return () => void unmount(app);
  },
};

test.each(Object.keys(draw))(
  'useDirection in %s: ltr on its own, that of the provider inside, and as it changes',
  async (name) => {
    const host = document.body.appendChild(document.createElement('div'));
    const stop = draw[name]!(host);
    const ways = () => [...host.querySelectorAll('i')].map((each) => each.textContent);
    await vi.waitFor(() => expect(ways()).toEqual(['ltr', 'rtl']));
    host.querySelector('button')!.click();
    await vi.waitFor(() => expect(ways()).toEqual(['ltr', 'ltr']));
    stop();
    host.remove();
  },
);
