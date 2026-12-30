import { hydrate, render } from '@solidjs/web';
import { createComponent } from 'solid-js';
import { describe } from 'vitest';
import * as ui from '../../src/solid/index.js';
import { type Draw, eachWorks } from '../any/each.js';
import { drawOnServer, h, open } from '../any/solid.js';

describe('drawn in the browser', () => {
  const draw: Draw = (host, make) => render(() => createComponent(() => open(make()), {}), host);
  eachWorks(h, ui, draw);
});

describe('taken over from a server', () => {
  const draw: Draw = (host, make) => {
    const { html, head } = drawOnServer(make);
    new Function(head)();
    host.innerHTML = html;
    return hydrate(() => createComponent(() => open(make()), {}), host);
  };
  eachWorks(h, ui, draw);
});
