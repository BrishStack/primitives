/**
 * Type to jump: the letters typed within half a second of each other make one search, from the item
 * after the current one. The same letter repeated walks through the items that start with it.
 */
export function createTypeahead(timeout = 500) {
  let typed = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (items: HTMLElement[], key: string, current: HTMLElement | undefined): HTMLElement | undefined => {
    if (key.length !== 1) return undefined;
    clearTimeout(timer);
    timer = setTimeout(() => {
      typed = '';
    }, timeout);
    typed += key.toLocaleLowerCase();
    const repeated = [...typed].every((c) => c === typed[0]);
    const search = repeated ? typed[0]! : typed;
    const from = current ? items.indexOf(current) : -1;
    // A longer word may still match the current item; a single letter moves on.
    const start = from + (search.length === 1 ? 1 : 0);
    const ordered = items.map((_, i) => items[(start + i + items.length) % items.length]!);
    return ordered.find((item) => (item.textContent ?? '').trim().toLocaleLowerCase().startsWith(search));
  };
}
