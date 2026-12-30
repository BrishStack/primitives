import { createTooltip, type TooltipApi, type TooltipOptions } from '../tooltip/create-tooltip.js';

export type HoverCardApi = ReturnType<typeof createHoverCard>;

export type HoverCardOptions = Omit<TooltipOptions, 'group'>;

/** The opening and closing behaviour is a tooltip's, with slower delays and placed below. */
export function createHoverCard(options: HoverCardOptions = {}) {
  // Inherited, not copied: the options stay lazily read.
  const card = createTooltip(
    Object.create(options, {
      placement: { get: () => options.placement ?? 'bottom' },
      group: { value: undefined },
    }) as TooltipOptions,
  );
  return {
    ...card,
    getTriggerProps() {
      const props = Object.getOwnPropertyDescriptors(card.getTriggerProps());
      // It says nothing that following the link does not: the card is for the eye.
      const { id: _, 'aria-describedby': __, ...rest } = props;
      return Object.defineProperties({}, rest) as Omit<
        ReturnType<TooltipApi['getTriggerProps']>,
        'id' | 'aria-describedby'
      >;
    },
    getContentProps() {
      const props = Object.getOwnPropertyDescriptors(card.getContentProps());
      const { id: _, role: __, ...rest } = props;
      return Object.defineProperties({ 'data-hover-card': '' }, rest) as Omit<
        ReturnType<TooltipApi['getContentProps']>,
        'id' | 'role'
      > & { 'data-hover-card': '' };
    },
  };
}
