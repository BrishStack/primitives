// The half of Solid that is for a server, which a browser never gets by itself. `server:solid` is this file, with it.
export { createComponent } from 'solid-js';
export { dynamic, generateHydrationScript, renderToString } from '@solidjs/web';
export * as ui from '../../src/libraries/solid/index.js';
