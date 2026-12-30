import { part, single } from '../../internal/describe.js';

const HIDDEN =
  'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;';

/** Out of sight, but read by screen readers: the text of an icon button, say. */
export const visuallyHiddenParts = single(
  'VisuallyHidden',
  part('span', () => ({ props: { style: HIDDEN } })),
);
