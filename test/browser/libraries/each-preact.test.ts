// Written by `npm run preact` from `test/browser/libraries/each-react.test.ts`. Change that one.
import { createElement, StrictMode } from 'preact/compat';
import { createRoot, hydrateRoot } from 'preact/compat/client';
import { renderToString } from 'preact-render-to-string';
import { describe } from 'vitest';
import * as ui from '../../../src/libraries/preact/index.js';
import { type Draw, eachWorks, type H } from '../../libraries/each.js';

const h: H = (type, given, ...children) => {
  const { for: htmlFor, ...props } = (given ?? {}) as { for?: string };
  return createElement(type as 'label', { ...props, ...(htmlFor && { htmlFor }) }, ...(children as string[]));
};
const page = (make: () => unknown) =>
  createElement(
    StrictMode,
    null,
    createElement(() => make() as never, null),
  );

describe('drawn in the browser', () => {
  const draw: Draw = (host, make) => {
    const root = createRoot(host);
    root.render(page(make));
    return () => root.unmount();
  };
  eachWorks(h, ui, draw);
});

describe('taken over from a server', () => {
  const draw: Draw = (host, make) => {
    host.innerHTML = renderToString(page(make));
    const root = hydrateRoot(host, page(make));
    return () => root.unmount();
  };
  eachWorks(h, ui, draw);
});
