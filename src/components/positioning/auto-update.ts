export interface VirtualElement {
  getBoundingClientRect(): { x: number; y: number; width: number; height: number };
}

/** The elements that can scroll `el`, from its parent out, across shadow roots, ending with the window. */
function scrollParents(el: Element): (Element | Window)[] {
  const parents: (Element | Window)[] = [];
  let node: Node | null = el;
  while (node) {
    const parent: Node | null = node.parentNode ?? (node as ShadowRoot).host ?? null;
    if (parent instanceof Element) {
      const { overflow, overflowX, overflowY } = getComputedStyle(parent);
      if (/auto|scroll|overlay|hidden/.test(overflow + overflowX + overflowY)) parents.push(parent);
    }
    node = parent;
  }
  parents.push(window);
  return parents;
}

/**
 * Calls `update` whenever the anchor or the floating element may have moved or changed size: on
 * scroll of anything that contains them, on window resize, and when either is resized. Several
 * causes in one frame make one call. Returns the function that stops it.
 *
 * shortcut: a change that moves an element without scrolling or resizing anything (an animation on
 * a sibling, content inserted above) is not noticed. Upgrade with an IntersectionObserver or a
 * per-frame check if a component needs it.
 */
export function autoUpdate(anchor: Element | VirtualElement, floating: HTMLElement, update: () => void): () => void {
  let frame = 0;
  let stopped = false;
  const schedule = () => {
    if (frame || stopped) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!stopped) update();
    });
  };

  const targets = new Set<Element | Window>([window, ...scrollParents(floating)]);
  if (anchor instanceof Element) for (const parent of scrollParents(anchor)) targets.add(parent);
  for (const target of targets) target.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  const observer = new ResizeObserver(schedule);
  observer.observe(floating);
  if (anchor instanceof Element) observer.observe(anchor);

  return () => {
    stopped = true;
    if (frame) cancelAnimationFrame(frame);
    for (const target of targets) target.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    observer.disconnect();
  };
}
