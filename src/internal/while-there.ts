/**
 * A `ref` for something that lasts as long as its element: `start` runs when the element is on the page, and what it
 * returns when the element goes. A part calls its `ref` with the element, and with `undefined` at the end.
 */
export function whileThere(start: (el: HTMLElement) => () => void): (el: HTMLElement | undefined) => void {
  let stop: (() => void) | undefined;
  return (el) => {
    stop?.();
    stop = el && start(el);
  };
}
