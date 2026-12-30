import * as server from 'server:svelte';
import { hydrate, mount, unmount } from 'svelte';
import { describe } from 'vitest';
import * as ui from '../../../src/libraries/svelte/index.js';
import { type Draw, eachWorks } from '../../libraries/each.js';
import { pairs } from '../../libraries/pairs.js';
import { h, type Tree as Made } from '../../libraries/svelte/tree.js';
import Tree from '../../libraries/svelte/Tree.svelte';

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
