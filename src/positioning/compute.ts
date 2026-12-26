export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Placement = Side | `${Side}-start` | `${Side}-end`;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ComputeOptions {
  placement: Placement;
  /** Text direction. `start` and `end` on the top and bottom sides swap in right-to-left. */
  dir?: 'ltr' | 'rtl' | undefined;
  /** The gap between the anchor and the floating box. Default 0. */
  offset?: number | undefined;
  /**
   * Switch to the opposite side when the box would overflow the boundary on its side. Default on.
   * With room at neither `left` nor `right`, the box goes under or over the anchor instead.
   */
  flip?: boolean | undefined;
  /** Slide along the edge to stay inside the boundary, keeping this much space from it. `false` is off. Default 0. */
  shift?: number | false | undefined;
  /** Give the box the width of the anchor. */
  sizeToAnchor?: boolean | undefined;
  /** Where the arrow goes: its size, and how close to a corner of the box it may come. */
  arrow?: { size: number; padding?: number | undefined } | undefined;
}

export interface Position {
  x: number;
  y: number;
  /** The side actually used, after flipping. */
  placement: Placement;
  /** Set when `sizeToAnchor` is on. */
  width?: number;
  /** The arrow's offset along the box's top or bottom edge (for the top and bottom sides). */
  arrowX?: number;
  /** The arrow's offset along the box's left or right edge (for the left and right sides). */
  arrowY?: number;
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

function split(placement: Placement): [Side, 'start' | 'end' | 'center'] {
  const [side, align] = placement.split('-') as [Side, 'start' | 'end' | undefined];
  return [side, align ?? 'center'];
}

const join = (side: Side, align: 'start' | 'end' | 'center'): Placement =>
  align === 'center' ? side : `${side}-${align}`;

/** The box's top-left corner for `side`, before any shifting. */
function place(
  anchor: Rect,
  size: { width: number; height: number },
  side: Side,
  align: 'start' | 'end' | 'center',
  dir: 'ltr' | 'rtl',
  offset: number,
): { x: number; y: number } {
  if (side === 'top' || side === 'bottom') {
    const y = side === 'top' ? anchor.y - size.height - offset : anchor.y + anchor.height + offset;
    // `start` is the leading edge of the text: the left in ltr, the right in rtl.
    const toLeft = (align === 'start') === (dir === 'ltr');
    const x =
      align === 'center'
        ? anchor.x + (anchor.width - size.width) / 2
        : toLeft
          ? anchor.x
          : anchor.x + anchor.width - size.width;
    return { x, y };
  }
  const x = side === 'left' ? anchor.x - size.width - offset : anchor.x + anchor.width + offset;
  const y =
    align === 'center'
      ? anchor.y + (anchor.height - size.height) / 2
      : align === 'start'
        ? anchor.y
        : anchor.y + anchor.height - size.height;
  return { x, y };
}

/** How far the box sticks out of the boundary on `side`. Zero or less means it fits. */
function overflow(box: Rect, boundary: Rect, side: Side): number {
  if (side === 'top') return boundary.y - box.y;
  if (side === 'bottom') return box.y + box.height - (boundary.y + boundary.height);
  if (side === 'left') return boundary.x - box.x;
  return box.x + box.width - (boundary.x + boundary.width);
}

/**
 * Where to put a floating box of `floating` size next to `anchor`, inside `boundary`. Pure geometry,
 * in one coordinate space (the viewport's, for `position: fixed`).
 */
export function computePosition(
  anchor: Rect,
  floating: { width: number; height: number },
  boundary: Rect,
  options: ComputeOptions,
): Position {
  const dir = options.dir ?? 'ltr';
  const offset = options.offset ?? 0;
  const size = options.sizeToAnchor ? { width: anchor.width, height: floating.height } : floating;
  let [side, align] = split(options.placement);

  const gap = options.shift || 0;
  const within = (at: number, length: number, start: number, room: number): number =>
    clamp(at, start + gap, Math.max(start + gap, start + room - gap - length));
  let { x, y } = place(anchor, size, side, align, dir, offset);
  if (options.flip !== false && overflow({ x, y, ...size }, boundary, side) > 0) {
    const flipped = OPPOSITE[side];
    const other = place(anchor, size, flipped, align, dir, offset);
    if (overflow({ ...other, ...size }, boundary, flipped) <= 0) {
      side = flipped;
      ({ x, y } = other);
    } else if ((side === 'left' || side === 'right') && options.shift !== false) {
      const upright = computePosition(anchor, floating, boundary, { ...options, placement: join('bottom', align) });
      const box = { ...upright, ...size };
      if (overflow(box, boundary, 'top') <= 0 && overflow(box, boundary, 'bottom') <= 0) return upright;
      // No room there either: on top of the anchor, which is better than out of the window.
      x = within(x, size.width, boundary.x, boundary.width);
    }
  }

  if (options.shift !== false) {
    if (side === 'top' || side === 'bottom') {
      x = within(x, size.width, boundary.x, boundary.width);
      // Never so far that the box no longer touches the anchor.
      x = clamp(x, anchor.x - size.width, anchor.x + anchor.width);
    } else {
      y = within(y, size.height, boundary.y, boundary.height);
      y = clamp(y, anchor.y - size.height, anchor.y + anchor.height);
    }
  }

  const position: Position = { x, y, placement: join(side, align) };
  if (options.sizeToAnchor) position.width = size.width;
  if (options.arrow) {
    const { size: arrow, padding: arrowPadding = 0 } = options.arrow;
    const along = (center: number, start: number, length: number): number => {
      const min = arrowPadding;
      const max = length - arrow - arrowPadding;
      return max < min ? (length - arrow) / 2 : clamp(center - start - arrow / 2, min, max);
    };
    if (side === 'top' || side === 'bottom') position.arrowX = along(anchor.x + anchor.width / 2, x, size.width);
    else position.arrowY = along(anchor.y + anchor.height / 2, y, size.height);
  }
  return position;
}
