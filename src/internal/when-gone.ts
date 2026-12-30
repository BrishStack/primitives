/**
 * Runs `fn` once `el` has left the page. That is now where a change is drawn at once, as in BrishStack, and a moment
 * later in a library that draws after the event, such as React and Vue. It does not run when `el` stays.
 */
export function whenGone(el: Element, fn: () => void): void {
  if (!el.isConnected) fn();
  else queueMicrotask(() => !el.isConnected && fn());
}
