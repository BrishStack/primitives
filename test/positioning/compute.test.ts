import { expect, test } from 'vitest';
import { computePosition, type Rect } from '../../src/positioning/compute.js';

const boundary: Rect = { x: 0, y: 0, width: 1000, height: 1000 };
const anchor: Rect = { x: 100, y: 100, width: 50, height: 20 };
const floating = { width: 100, height: 40 };
const at = (options: Parameters<typeof computePosition>[3], a = anchor, b = boundary, f = floating) =>
  computePosition(a, f, b, options);

test('bottom centres under the anchor and sits offset below it', () => {
  const r = at({ placement: 'bottom', offset: 8 });
  expect(r).toMatchObject({ x: 75, y: 128, placement: 'bottom' });
});

test('top, left and right sit on their side, centred on the other axis', () => {
  expect(at({ placement: 'top', offset: 8 })).toMatchObject({ x: 75, y: 52 });
  expect(at({ placement: 'right', offset: 8 })).toMatchObject({ x: 158, y: 90 });
  expect(at({ placement: 'left', offset: 8, flip: false })).toMatchObject({ x: -8, y: 90 });
});

test('start and end align edges, and swap sides in right-to-left (Review Focus 4)', () => {
  expect(at({ placement: 'bottom-start' }).x).toBe(100);
  expect(at({ placement: 'bottom-end' }).x).toBe(50);
  expect(at({ placement: 'bottom-start', dir: 'rtl' }).x).toBe(50);
  expect(at({ placement: 'bottom-end', dir: 'rtl' }).x).toBe(100);
  expect(at({ placement: 'top-end', dir: 'rtl' }).x).toBe(100);
});

test('start and end on the left and right sides are top and bottom, in either direction', () => {
  expect(at({ placement: 'right-start' }).y).toBe(100);
  expect(at({ placement: 'right-end' }).y).toBe(80);
  expect(at({ placement: 'right-start', dir: 'rtl' }).y).toBe(100);
});

test('flips to the opposite side when there is no room, and says so', () => {
  const low = { ...anchor, y: 150 };
  const small = { ...boundary, height: 200 };
  expect(at({ placement: 'bottom', offset: 8 }, low, small)).toMatchObject({ placement: 'top', y: 102 });
  expect(at({ placement: 'bottom', offset: 8, flip: false }, low, small)).toMatchObject({
    placement: 'bottom',
    y: 178,
  });
});

test('keeps the preferred side when neither side has room', () => {
  const tiny = { ...boundary, height: 100 };
  const tall = { width: 100, height: 80 };
  const a = { ...anchor, y: 40 };
  expect(at({ placement: 'bottom', offset: 8 }, a, tiny, tall)).toMatchObject({ placement: 'bottom', y: 68 });
});

test('flips left and right too', () => {
  const edge = { ...anchor, x: 900 };
  expect(at({ placement: 'right', offset: 8 }, edge)).toMatchObject({ placement: 'left', x: 792 });
});

test('shift slides along the edge to stay inside the boundary, with padding', () => {
  const near = { ...anchor, x: 950 };
  expect(at({ placement: 'bottom', shift: 8 }, near).x).toBe(892);
  expect(at({ placement: 'bottom', shift: false }, near).x).toBe(925);
});

test('shift never carries the box away from the anchor', () => {
  const off = { ...anchor, x: -80 };
  expect(at({ placement: 'bottom', shift: 8 }, off).x).toBe(-30);
});

test('sizeToAnchor takes the width of the anchor', () => {
  expect(at({ placement: 'bottom', sizeToAnchor: true })).toMatchObject({ x: 100, width: 50 });
});

test('the arrow points at the anchor centre and stays inside the box', () => {
  const r = at({ placement: 'bottom', arrow: { size: 10, padding: 4 } });
  expect(r.arrowX).toBe(45);
  const near = { ...anchor, x: 950 };
  const shifted = at({ placement: 'bottom', shift: 8, arrow: { size: 10, padding: 4 } }, near);
  expect(shifted.arrowX).toBe(78);
  expect(at({ placement: 'right', arrow: { size: 10, padding: 4 } }).arrowY).toBe(15);
});
