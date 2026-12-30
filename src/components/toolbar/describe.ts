import { describe, part } from '../../internal/describe.js';
import { withData } from '../../internal/with-data.js';
import { line } from '../separator/describe.js';
import { createToolbar, type ToolbarApi, type ToolbarOptions } from './create-toolbar.js';

const control = (toolbar: ToolbarApi, user: { disabled?: boolean | undefined }) => ({
  props: withData(toolbar.createItem(() => Boolean(user.disabled)).props, {
    get disabled() {
      return user.disabled;
    },
  }),
});

/** Controls grouped in one tab stop. Name it with `aria-label`. */
export const toolbarParts = describe<ToolbarOptions>()({
  name: 'Toolbar',
  create: createToolbar,
  live: [],
  root: part('div', (toolbar: ToolbarApi, _: ToolbarOptions) => ({ props: toolbar.getRootProps() }), {
    own: ['orientation', 'loop'],
  }),
  parts: {
    Button: part('button', control),
    Link: part('a', control),
    /** A line between groups: it runs across the toolbar. */
    Separator: line((toolbar: ToolbarApi, user) => ({
      get orientation() {
        return user.orientation ?? (toolbar.orientation() === 'horizontal' ? 'vertical' : 'horizontal');
      },
      get decorative() {
        return user.decorative;
      },
    })),
  },
});
