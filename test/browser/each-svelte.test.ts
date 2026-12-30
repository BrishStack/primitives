import * as server from 'server:svelte';
import { hydrate, mount, unmount } from 'svelte';
import { describe } from 'vitest';
import * as ui from '../../src/svelte/index.js';
import { type Draw, eachWorks } from '../any/each.js';
import { pairs } from '../any/pairs.js';
import { h, type Tree as Made } from '../any/svelte/tree.js';
import Tree from '../any/svelte/Tree.svelte';

const drawn = pairs(ui, server.ui);

describe('drawn in the browser', () => {
  const draw: Draw = (host, make) => {
    const app = mount(Tree, { target: host, props: { what: make() as Made, own: (part: unknown) => part as never } });
    return () => void unmount(app);
  };
  eachWorks(h, ui, draw);
});

describe('taken over from a server', () => {
  const draw: Draw = (host, make) => {
    const what = make() as Made;
    host.innerHTML = server.render(server.Tree, {
      props: { what, own: (part: unknown) => drawn.get(part) as never },
    }).body;
    const app = hydrate(Tree, { target: host, props: { what, own: (part: unknown) => part as never } });
    return () => void unmount(app);
  };
  eachWorks(h, ui, draw);
});
