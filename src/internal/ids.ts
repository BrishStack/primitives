import { createUniqueId } from '@brishstack/signals';

/**
 * Ids for the parts of one component, sharing one base: `createIds('trigger', 'content')` gives
 * `{ trigger: 'x-trigger', content: 'x-content' }`. The base is counted per root, so it is the same
 * on the server and in the browser, and ARIA links are right on the first render.
 */
export function createIds<K extends string>(...parts: K[]): Record<K, string> {
  const base = createUniqueId();
  return Object.fromEntries(parts.map((part) => [part, `${base}-${part}`])) as Record<K, string>;
}
