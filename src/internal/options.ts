/** The options of a listbox that can be chosen, in document order. */
export function enabledOptions(container: Element | null | undefined): HTMLElement[] {
  return [...(container?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? [])];
}
