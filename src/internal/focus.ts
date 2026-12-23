import { inLayerAbove, inReachable } from './layers.js';

const CANDIDATES =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

/** Whether it is rendered: not `hidden`, no `display: none` on it or an ancestor, and not `visibility: hidden` itself. */
function visible(el: Element): boolean {
  if (getComputedStyle(el).visibility === 'hidden') return false;
  for (
    let node: Element | null = el;
    node;
    node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null
  ) {
    if (node.hasAttribute('hidden') || getComputedStyle(node).display === 'none') return false;
  }
  return true;
}

function tabbable(el: HTMLElement): boolean {
  if ((el as HTMLButtonElement).disabled) return false;
  if (el instanceof HTMLInputElement && el.type === 'hidden') return false;
  const tabindex = el.getAttribute('tabindex');
  if (tabindex !== null && Number(tabindex) < 0) return false;
  if (el.closest('[inert]')) return false;
  return visible(el);
}

/**
 * The elements Tab can reach inside `root`, in document order, including those in open shadow roots
 * and slotted into them.
 *
 * shortcut: a positive `tabindex` is included in document order, not tabbed first as browsers do.
 * Upgrade if a component needs to honour positive tabindex values.
 */
export function tabbables(root: Element): HTMLElement[] {
  const found: HTMLElement[] = [];
  const visit = (el: Element): void => {
    if (el.matches(CANDIDATES) && tabbable(el as HTMLElement)) found.push(el as HTMLElement);
    if (el.shadowRoot) {
      for (const child of el.shadowRoot.children) visit(child);
    } else if (el instanceof HTMLSlotElement) {
      for (const assigned of el.assignedElements({ flatten: true })) visit(assigned);
    } else {
      for (const child of el.children) visit(child);
    }
  };
  for (const child of root.children) visit(child);
  return found;
}

export interface FocusScopeOptions {
  /** The scope's element, once it exists. */
  node: () => Element | null | undefined;
  /** Whether Tab and focus are kept inside the node. Only the newest scope traps. */
  trapped?: (() => boolean) | undefined;
  /** Put focus back where it was when the scope ends. */
  restoreFocus?: boolean | undefined;
  /** What to focus first. Default: the first tabbable, or the node itself. */
  initialFocus?: (() => HTMLElement | null | undefined) | undefined;
  /** Called before focus moves in. `event.preventDefault()` leaves focus where it is. */
  onOpenAutoFocus?: ((event: Event) => void) | undefined;
  /** Called before focus is restored. `event.preventDefault()` leaves focus where it is. */
  onCloseAutoFocus?: ((event: Event) => void) | undefined;
}

interface Scope {
  node: () => Element | null | undefined;
  trapped: () => boolean;
  /** The last element that had focus inside the node, to return to when focus is pushed back. */
  last: HTMLElement | undefined;
}

const scopes: Scope[] = [];
const top = (): Scope | undefined => scopes[scopes.length - 1];

function focusNode(node: Element): void {
  if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '-1');
  (node as HTMLElement).focus({ preventScroll: true });
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
  const scope = top();
  const node = scope?.trapped() ? scope.node() : undefined;
  if (!node) return;
  const items = tabbables(node);
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) {
    event.preventDefault();
    focusNode(node);
    return;
  }
  if (inLayerAbove(node, event)) return;
  const current = event.composedPath()[0];
  if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && (current === first || current === node)) {
    event.preventDefault();
    last.focus();
  }
}

function onFocusin(event: FocusEvent): void {
  const scope = top();
  const node = scope?.trapped() ? scope.node() : undefined;
  if (!scope || !node) return;
  if (inLayerAbove(node, event) || inReachable(event)) return;
  if (event.composedPath().includes(node)) {
    const target = event.composedPath()[0];
    if (target instanceof HTMLElement) scope.last = target;
    return;
  }
  const back = scope.last?.isConnected ? scope.last : (tabbables(node)[0] ?? node);
  if (back === node) focusNode(node);
  else (back as HTMLElement).focus({ preventScroll: true });
}

function listen(add: boolean): void {
  if (add) {
    document.addEventListener('keydown', onKeydown, true);
    document.addEventListener('focusin', onFocusin, true);
  } else {
    document.removeEventListener('keydown', onKeydown, true);
    document.removeEventListener('focusin', onFocusin, true);
  }
}

/**
 * Moves focus into `node`, optionally keeps it there, and returns it to where it was when the
 * returned function is called. Returns the dispose function. Scopes stack: only the newest traps, so
 * a dialog opened from a dialog keeps focus in the inner one, and the outer resumes when it ends.
 */
export function createFocusScope(options: FocusScopeOptions): () => void {
  const previous = document.activeElement;
  const scope: Scope = { node: options.node, trapped: () => options.trapped?.() ?? false, last: undefined };
  if (scopes.length === 0) listen(true);
  scopes.push(scope);

  const open = new Event('focusScope.openAutoFocus', { cancelable: true });
  options.onOpenAutoFocus?.(open);
  const node = options.node();
  if (!open.defaultPrevented && node) {
    const target = options.initialFocus?.() ?? tabbables(node)[0];
    if (target) target.focus({ preventScroll: true });
    else focusNode(node);
  }

  return () => {
    const index = scopes.indexOf(scope);
    if (index >= 0) scopes.splice(index, 1);
    if (scopes.length === 0) listen(false);
    if (!options.restoreFocus) return;
    const close = new Event('focusScope.closeAutoFocus', { cancelable: true });
    options.onCloseAutoFocus?.(close);
    if (close.defaultPrevented) return;
    try {
      // The element may be gone, or may no longer take focus: then focus stays on the page body.
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
      else (document.activeElement as HTMLElement | null)?.blur?.();
    } catch {
      // Focusing is best effort and never breaks closing.
    }
  };
}
