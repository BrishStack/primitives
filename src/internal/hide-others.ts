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
  for (let node: Element = target; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || SKIPPED.has(sibling.tagName) || sibling.hasAttribute('aria-live')) continue;
      const count = hidden.get(sibling);
      if (count !== undefined) {
        hidden.set(sibling, count + 1);
      } else if (sibling.getAttribute('aria-hidden') === 'true' || sibling.hasAttribute('inert')) {
        continue;
      } else {
        sibling.setAttribute('aria-hidden', 'true');
        sibling.setAttribute('inert', '');
        hidden.set(sibling, 1);
      }
      mine.push(sibling);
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
