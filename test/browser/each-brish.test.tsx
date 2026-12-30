import type { Renderable } from '@brishstack/js';
import { render } from '@brishstack/web';
import * as ui from '../../src/index.js';
import { Polymorphic } from '../../src/internal/polymorphic.js';
import { eachWorks, type H } from '../any/each.js';

/** Made only where it stands, so that it finds what is around it. */
class Later {
  constructor(readonly make: () => Renderable) {}
}
const now = (what: unknown): Renderable => (what instanceof Later ? what.make() : (what as Renderable));
const css = (style: object) =>
  Object.entries(style)
    .map(([name, value]) => `${name}:${value}`)
    .join(';');

const h: H = (type, given, ...children) => {
  const { style, key: _, ...rest } = (given ?? {}) as Record<string, unknown>;
  const [first] = children;
  const props = { ...rest, ...(style ? { style: css(style as object) } : {}) };
  if (children.length)
    Object.defineProperty(props, 'children', {
      get: () => (typeof first === 'function' ? (...all: unknown[]) => now(first(...all)) : children.map(now)),
      enumerable: true,
    });
  return new Later(() => {
    if (typeof type === 'string') return <Polymorphic tag={type as 'div'} {...props} />;
    const Part = type as (props: object) => Renderable;
    return <Part {...props} />;
  });
};

eachWorks(h, ui, (host, make) => render(() => now(make()), host));
