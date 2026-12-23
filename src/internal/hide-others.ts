/** Put on what stays usable over a modal layer: the toasts. */
export const ALWAYS_REACHABLE = 'data-bs-live';

/** What is hidden, and by how many callers. An element already hidden by something else is never in it. */
const hidden = new Map<Element, number>();
const SKIPPED = new Set(['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT']);

/**
 * Hides everything on the page except `target` and the elements that lead to it, from assistive
 * technology (`aria-hidden`) and from focus and clicks (`inert`). For a modal layer. Returns the
 * function that undoes it. Reference counted: overlapping calls restore only when the last ends.
 *
 * An element that already has `aria-hidden="true"` or `inert` is left as it was, and so is a live
 * region (`aria-live`), so a toast can still be announced. Elements added later are not hidden.
 */
export function hideOthers(target: Element): () => void {
  const mine: Element[] = [];
  const hide = (el: Element): void => {
    if (SKIPPED.has(el.tagName) || el.hasAttribute('aria-live') || el.hasAttribute(ALWAYS_REACHABLE)) return;
    // Toasts stay reachable, so what holds them is hidden around them.
    if (el.querySelector(`[${ALWAYS_REACHABLE}]`)) {
      for (const child of el.children) hide(child);
      return;
    }
    const count = hidden.get(el);
    if (count !== undefined) {
      hidden.set(el, count + 1);
    } else if (el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('inert')) {
      return;
    } else {
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('inert', '');
      hidden.set(el, 1);
    }
    mine.push(el);
  };
  for (let node: Element = target; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node) hide(sibling);
    }
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    for (const el of mine) {
      const count = (hidden.get(el) ?? 1) - 1;
      if (count > 0) {
        hidden.set(el, count);
        continue;
      }
      hidden.delete(el);
      el.removeAttribute('aria-hidden');
      el.removeAttribute('inert');
    }
  };
}

/**
 * Makes `node` reachable again if it sits in something hidden: a portalled list or menu opened from
 * inside a modal layer. Returns the function that hides it again.
 */
export function revealHidden(node: Element): () => void {
  const lifted: Element[] = [];
  for (let el: Element | null = node; el; el = el.parentElement) {
    if (!hidden.has(el)) continue;
    el.removeAttribute('aria-hidden');
    el.removeAttribute('inert');
    lifted.push(el);
  }
  return () => {
    for (const el of lifted) {
      if (!hidden.has(el)) continue;
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('inert', '');
    }
  };
}
