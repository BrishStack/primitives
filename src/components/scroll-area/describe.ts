import { part, single } from '../../internal/describe.js';

/**
 * A box that scrolls, reachable by keyboard so that it can be scrolled without a mouse. It uses the
 * browser's scrollbars. Give it `aria-label` or `aria-labelledby`.
 */
export const scrollAreaParts = single(
  'ScrollArea',
  part(
    'div',
    (_: unknown, user: { 'aria-label'?: string | undefined; 'aria-labelledby'?: string | undefined }) => ({
      props: {
        tabindex: 0,
        get role() {
          return user['aria-label'] || user['aria-labelledby'] ? ('region' as const) : undefined;
        },
        style: 'overflow:auto;',
      },
    }),
    { yields: ['tabindex', 'role'] },
  ),
);
