import { mount, unmount } from 'svelte';
import type { Start } from './behaviour.js';
import Demo from './svelte/Demo.svelte';

export const start: Start = (host, asked) => {
  const app = mount(Demo, { target: host, props: { asked } });
  return () => void unmount(app);
};
