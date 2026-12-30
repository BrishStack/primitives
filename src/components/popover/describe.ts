import { type DialogRootOptions, dialogParts } from '../dialog/describe.js';
import { describe, outside, part } from '../../internal/describe.js';
import { createPopover, type PopoverApi, type PopoverOptions } from './create-popover.js';

export type PopoverRootOptions = DialogRootOptions &
  Pick<PopoverOptions, 'placement' | 'offset' | 'flip' | 'shift' | 'dir' | 'arrowSize'>;

/** The family is a dialog's, so another kind of dialog may be around it. */
const its = (popover: Partial<PopoverApi>): PopoverApi => {
  if (!popover.position) throw outside('Popover');
  return popover as PopoverApi;
};

const { Trigger, Close } = dialogParts.parts;

/** The parts of a popover. `Trigger` and `Close` are a dialog's. */
export const popoverParts = describe<PopoverRootOptions>()({
  name: 'Popover',
  family: 'Dialog',
  create: createPopover,
  live: ['open'],
  parts: {
    Trigger,
    /** Positions the popover against this instead of the trigger. */
    Anchor: part('div', (popover: PopoverApi) => ({ props: its(popover).getAnchorProps() })),
    Content: part(
      'div',
      (popover: PopoverApi, user: { 'aria-label'?: string | undefined; 'aria-labelledby'?: string | undefined }) => {
        const props = its(popover).getContentProps();
        const by = Object.getOwnPropertyDescriptor(props, 'aria-labelledby')!.get!;
        // Your own name for it wins over a link to the trigger's.
        Object.defineProperty(props, 'aria-labelledby', {
          get: () => (user['aria-label'] ? undefined : (user['aria-labelledby'] ?? by())),
          enumerable: true,
        });
        return { props, when: () => popover.open(), leaves: true };
      },
      { portal: true, yields: ['dir'] },
    ),
    /** A small pointer at the anchor. It is placed along the edge facing the anchor; style that edge with `data-placement`. */
    Arrow: part('span', (popover: PopoverApi) => ({ props: its(popover).getArrowProps() }), {
      yields: ['aria-hidden', 'data-placement'],
    }),
    Close,
  },
});
