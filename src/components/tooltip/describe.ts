import { type Around, describe, part } from '../../internal/describe.js';
import {
  createTooltip,
  createTooltipGroup,
  type TooltipApi,
  type TooltipGroup,
  type TooltipGroupOptions,
  type TooltipOptions,
} from './create-tooltip.js';

export type TooltipRootOptions = Omit<TooltipOptions, 'open' | 'group' | 'direction'> & { open?: boolean | undefined };

const GROUP = 'Tooltip.Provider';

/** The parts of a tooltip. `Provider` is optional, and shares delays between tooltips. */
export const tooltipParts = describe<TooltipRootOptions>()({
  name: 'Tooltip',
  near: GROUP,
  create: (options: TooltipOptions & Around) =>
    createTooltip(
      Object.create(options, { group: { value: options.near as TooltipGroup | undefined } }) as TooltipOptions,
    ),
  live: ['open'],
  parts: {
    Provider: part('', (_: unknown, user: TooltipGroupOptions) => ({ provide: createTooltipGroup(user) }), {
      provides: GROUP,
    }),
    Trigger: part(
      'button',
      (tooltip: TooltipApi, user: { 'aria-describedby'?: string | undefined }) => {
        const props = tooltip.getTriggerProps();
        const by = Object.getOwnPropertyDescriptor(props, 'aria-describedby')!.get!;
        // Beside a description of your own.
        Object.defineProperty(props, 'aria-describedby', {
          get: () => [user['aria-describedby'], by()].filter(Boolean).join(' ') || undefined,
          enumerable: true,
        });
        return { props };
      },
      { yields: ['id'] },
    ),
    Content: part(
      'div',
      (tooltip: TooltipApi) => ({ props: tooltip.getContentProps(), when: () => tooltip.open(), leaves: true }),
      { portal: true, yields: ['dir'] },
    ),
  },
});
