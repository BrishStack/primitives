import { createApp, createSSRApp, h as create, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe } from 'vitest';
import * as ui from '../../../src/libraries/vue/index.js';
import { type Draw, eachWorks, type H } from '../../libraries/each.js';

/** Vue wants new ones for each time that something is drawn, as a template makes them. */
class Later {
  constructor(readonly make: () => VNode) {}
}
const now = (what: unknown) => (what instanceof Later ? what.make() : (what as string));

const h: H = (type, props, ...children) =>
  new Later(() => {
    const [first] = children;
    if (typeof type === 'string') return create(type, props ?? {}, children.map(now));
    const slot = typeof first === 'function' ? (...given: unknown[]) => now(first(...given)) : () => children.map(now);
    return create(type as 'div', props ?? {}, children.length ? { default: slot } : {});
  });

describe('drawn in the browser', () => {
  const draw: Draw = (host, make) => {
    const app = createApp({ render: () => now(make()) });
    app.mount(host);
    return () => app.unmount();
  };
  eachWorks(h, ui, draw);
});

describe('taken over from a server', () => {
  const draw: Draw = (host, make) => {
    const page = { render: () => now(make()) };
    let app: ReturnType<typeof createSSRApp> | undefined;
    void renderToString(createSSRApp(page)).then((html) => {
      host.innerHTML = html;
      app = createSSRApp(page);
      app.mount(host);
    });
    return () => app?.unmount();
  };
  eachWorks(h, ui, draw);
});
