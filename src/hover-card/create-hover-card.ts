import { createTooltip, type TooltipApi, type TooltipOptions } from '../tooltip/create-tooltip.js';

export type HoverCardOptions = Omit<TooltipOptions, 'group'>;

/** The opening and closing behaviour is a tooltip's, with slower delays and placed below. */
export function createHoverCard(options: HoverCardOptions = {}): TooltipApi {
  return createTooltip({
    open: () => options.open?.(),
    defaultOpen: options.defaultOpen,
    onOpenChange: (open) => options.onOpenChange?.(open),
    get openDelay() {
      return options.openDelay ?? 700;
    },
    get closeDelay() {
      return options.closeDelay ?? 300;
    },
    get placement() {
      return options.placement ?? 'bottom';
    },
    get offset() {
      return options.offset;
    },
    get disabled() {
      return options.disabled;
    },
    get dir() {
      return options.dir;
    },
  });
}
