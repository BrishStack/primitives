import { describe, part } from '../../internal/describe.js';
import { type CollapsibleApi, type CollapsibleOptions, createCollapsible } from './create-collapsible.js';

export type CollapsibleRootOptions = Omit<CollapsibleOptions, 'open'> & { open?: boolean | undefined };

/** A section that shows and hides: `Root`, its `Trigger`, and the `Content`. */
export const collapsibleParts = describe<CollapsibleRootOptions>()({
  name: 'Collapsible',
  create: createCollapsible,
  live: ['open'],
  root: part('div', (section: CollapsibleApi, _: CollapsibleRootOptions) => ({ props: section.getRootProps() }), {
    own: ['open', 'defaultOpen', 'onOpenChange', 'disabled'],
  }),
  parts: {
    Trigger: part('button', (section: CollapsibleApi) => ({ props: section.getTriggerProps() }), { yields: ['id'] }),
    /**
     * Its height is set as `--bs-collapsible-content-height`, so an open or close can be animated in CSS.
     * The content is removed once its closing animation ends.
     */
    Content: part('div', (section: CollapsibleApi) => ({
      props: section.getContentProps(),
      when: () => section.open(),
      leaves: true,
    })),
  },
});
