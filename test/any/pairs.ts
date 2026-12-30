/** The parts that a server draws, by those of the browser. */
export function pairs(browser: object, server: object, all = new Map<unknown, unknown>()): Map<unknown, unknown> {
  for (const [name, part] of Object.entries(browser)) {
    const other = (server as Record<string, unknown>)[name];
    if (typeof part === 'function') all.set(part, other);
    else if (typeof part === 'object') pairs(part, other as object, all);
  }
  return all;
}
