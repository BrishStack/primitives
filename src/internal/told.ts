export type Ref = ((el: HTMLElement | undefined) => void) | undefined;
interface Told {
  tell: NonNullable<Ref>;
  el: HTMLElement | undefined;
}

/**
 * For a library that is ready with an outer element before what is in it, or with both before a box is at the end of
 * the page: all that are ready at one time are told together, inside first. `soon` runs a function after them.
 */
export function createTold(soon: (all: () => void) => void) {
  let waiting: Told[] = [];
  const tellAll = () => {
    const now = waiting;
    waiting = [];
    now.sort(({ el: a }, { el: b }) =>
      !a || !b || a === b ? 0 : a.contains(b) ? 1 : b.contains(a) ? -1 : a.compareDocumentPosition(b) & 4 ? -1 : 1,
    );
    for (const { tell, el } of now) tell(el);
  };
  /** Gives the function for when the element goes. */
  return (tell: NonNullable<Ref>, el: HTMLElement | undefined): (() => void) => {
    const one = { tell, el };
    if (waiting.push(one) === 1) soon(tellAll);
    return () => {
      if (waiting.includes(one)) waiting = waiting.filter((each) => each !== one);
      else tell(undefined);
    };
  };
}
