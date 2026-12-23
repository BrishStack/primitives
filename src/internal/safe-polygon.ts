type Point = { x: number; y: number };

const side = (p: Point, a: Point, b: Point) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

/**
 * Whether `point` lies between where the pointer left a submenu's trigger and the near edge of the
 * submenu: the way there, which crosses other items.
 */
export function headingFor(
  point: Point,
  from: Point,
  box: { left: number; right: number; top: number; bottom: number },
) {
  const x = box.left >= from.x ? box.left : box.right;
  const top = { x, y: box.top - 5 };
  const bottom = { x, y: box.bottom + 5 };
  const sides = [side(point, from, top), side(point, top, bottom), side(point, bottom, from)];
  return !(sides.some((s) => s < 0) && sides.some((s) => s > 0));
}
