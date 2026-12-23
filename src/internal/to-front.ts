/**
 * Moves a portalled box to the end of the page as it opens. One that stays mounted while closed was
 * added before anything that now contains its trigger, such as a dialog, and would paint under it.
 * Call before focus moves in: moving an element drops the focus inside it.
 */
export function toFront(node: Element): void {
  const portal = node.closest('[data-bs-portal]');
  if (portal?.parentElement === document.body && portal.nextSibling) document.body.append(portal);
}
