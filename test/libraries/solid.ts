import { dynamic } from '@solidjs/web';
import { createComponent, type Element } from 'solid-js';
import * as server from 'server:solid';
import * as ui from '../../src/libraries/solid/index.js';
import type { H } from './each.js';
import { pairs } from './pairs.js';

const drawn = pairs(ui, server.ui);

let onServer = false;
const later = new WeakSet<object>();
/** What `h` gives is made only when its parent draws it, so that it finds the parts around it. */
export const open = (what: unknown): Element => {
  if (Array.isArray(what)) return what.map(open) as unknown as Element;
  if (typeof what !== 'function') return what as Element;
  if (later.has(what)) return what();
  return ((...given: unknown[]) => open(what(...given))) as unknown as Element;
};
export const h: H = (type, given, ...children) => {
  const make = () => {
    const own = onServer ? server : { createComponent, dynamic };
    const Tag =
      typeof type === 'string'
        ? own.dynamic(() => type as 'div', { static: true })
        : ((onServer ? drawn.get(type) : type) as typeof ui.Label);
    const props = { ...given };
    if (children.length)
      Object.defineProperty(props, 'children', {
        enumerable: true,
        get: () => open(children.length === 1 ? children[0] : children),
      });
    return own.createComponent(Tag as typeof ui.Label, props);
  };
  later.add(make);
  return make;
};

/** The HTML of a server, and what Solid wants to run before anything else. */
export const drawOnServer = (make: () => unknown): { html: string; head: string } => {
  onServer = true;
  try {
    const html = server.renderToString(() => server.createComponent(() => open(make()), {}));
    const [, head = ''] = /<script[^>]*>([\s\S]*?)<\/script>/.exec(server.generateHydrationScript() as string) ?? [];
    return { html, head };
  } finally {
    onServer = false;
  }
};
