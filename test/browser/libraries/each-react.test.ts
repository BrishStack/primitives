import { createElement, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server.browser';
import { describe } from 'vitest';
import * as ui from '../../../src/libraries/react/index.js';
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
