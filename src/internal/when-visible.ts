/**
 * Runs `fn` once `el` is not `hidden` any more. That is now where a change is drawn at once, as in BrishStack, and a
 * moment later in a library that draws after the event, such as React and Vue.
 */
export function whenVisible(el: HTMLElement | undefined, fn: () => void): void {
  if (!el) return;
  if (!el.hidden) {
    fn();
    return;
  }
  const observer = new MutationObserver(() => {
    if (el.hidden) return;
    observer.disconnect();
    fn();
  });
  observer.observe(el, { attributeFilter: ['hidden'] });
}
