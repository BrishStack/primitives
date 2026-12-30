import { effect, onCleanup, signal, untrack } from '@brishstack/signals';
import { autoUpdate, type VirtualElement } from './auto-update.js';
import { computePosition, type Placement } from './compute.js';

export interface PositionOptions {
  /** What the box sits next to: an element, or a `getBoundingClientRect` for a point or a range. */
  anchor: () => Element | VirtualElement | null | undefined;
  floating: () => HTMLElement | null | undefined;
  /** Nothing is measured or listened to while this is false. */
  open: () => boolean;
  placement?: () => Placement;
  offset?: number | undefined;
  flip?: boolean | undefined;
  shift?: number | false | undefined;
  sizeToAnchor?: boolean | undefined;
  /** Default: the floating element's computed `direction`. */
  dir?: (() => 'ltr' | 'rtl') | undefined;
  arrow?: { size: number; padding?: number } | undefined;
}

export interface PositionApi {
  x: () => number;
  y: () => number;
  /** The side actually used, after flipping. */
  placement: () => Placement;
  /** Put these on the floating element. `position: fixed`, so the viewport is the coordinate space. */
  styles: () => { position: 'fixed'; top: string; left: string; width?: string };
  arrowX: () => number | undefined;
  arrowY: () => number | undefined;
}

/**
 * Positions a floating element next to an anchor while `open()` holds, and keeps it there as the
 * page scrolls and resizes. Reactive: the returned functions are signals.
 */
export function createPosition(options: PositionOptions): PositionApi {
  const [x, setX] = signal(0);
  const [y, setY] = signal(0);
  const [placement, setPlacement] = signal<Placement>(options.placement?.() ?? 'bottom');
  const [width, setWidth] = signal<number | undefined>(undefined);
  const [arrowX, setArrowX] = signal<number | undefined>(undefined);
  const [arrowY, setArrowY] = signal<number | undefined>(undefined);

  effect(() => {
    const anchor = options.anchor();
    const floating = options.floating();
    if (!options.open() || !anchor || !floating) return;
    // Read here, so that changing one of them places the box again.
    options.placement?.();
    void [options.offset, options.flip, options.shift];

    const update = () =>
      untrack(() => {
        const a = anchor.getBoundingClientRect();
        const root = document.documentElement;
        // Before the box is measured, so that `min-width: var(--anchor-width)` counts.
        floating.style.setProperty('--anchor-width', `${a.width}px`);
        const result = computePosition(
          { x: a.x, y: a.y, width: a.width, height: a.height },
          { width: floating.offsetWidth, height: floating.offsetHeight },
          { x: 0, y: 0, width: root.clientWidth, height: root.clientHeight },
          {
            placement: options.placement?.() ?? 'bottom',
            dir: options.dir?.() ?? (getComputedStyle(floating).direction === 'rtl' ? 'rtl' : 'ltr'),
            offset: options.offset,
            flip: options.flip,
            shift: options.shift,
            sizeToAnchor: options.sizeToAnchor,
            arrow: options.arrow,
          },
        );
        setX(result.x);
        setY(result.y);
        setPlacement(result.placement);
        setWidth(result.width);
        setArrowX(result.arrowX);
        setArrowY(result.arrowY);
      });

    // Fixed before the first measure, or a block element would still be as wide as the page.
    floating.style.position = 'fixed';
    update();
    onCleanup(autoUpdate(anchor, floating, update));
  });

  return {
    x,
    y,
    placement,
    styles: () => {
      const w = width();
      return { position: 'fixed', top: `${y()}px`, left: `${x()}px`, ...(w === undefined ? {} : { width: `${w}px` }) };
    },
    arrowX,
    arrowY,
  };
}
