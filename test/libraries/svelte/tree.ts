import { styleText } from '../../../src/internal/style.js';
import type { H } from '../each.js';

export type Tree = Made | string | number | null | undefined | ((...given: unknown[]) => Tree) | Tree[];
export class Made {
  constructor(
    readonly type: unknown,
    readonly props: Record<string, unknown>,
    readonly children: Tree[],
  ) {}
}
export const h: H = (type, given, ...children) => {
  const { onClick: onclick, style, ...props } = (given ?? {}) as Record<string, unknown>;
  return new Made(
    type,
    { ...props, ...(onclick !== undefined && { onclick }), ...(style !== undefined && { style: styleText(style) }) },
    children as Tree[],
  );
};
