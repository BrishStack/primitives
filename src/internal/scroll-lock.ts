let locks = 0;
let saved = '';

/**
 * Stops the page from scrolling behind a modal layer. Reference counted: the page unlocks when the
 * last lock is released. The scrollbar's width is added as padding, so the content does not jump.
 *
 * shortcut: the root element's inline style is put back whole, so a style set on it while locked is
 * lost. Upgrade if a component needs to change the root's style during a lock.
 */
export function lockScroll(): () => void {
  const root = document.documentElement;
  if (locks === 0) {
    saved = root.style.cssText;
    const scrollbar = window.innerWidth - root.clientWidth;
    const padding = Number.parseFloat(getComputedStyle(root).paddingRight) || 0;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${padding + scrollbar}px`;
  }
  locks++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks === 0) root.style.cssText = saved;
  };
}
