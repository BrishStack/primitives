/**
 * Runs the user's handler first, then the built-in one, unless the user called `preventDefault()`.
 * That is how a user opts out of a part's behaviour for one event.
 */
export function composeHandlers<E extends Event>(
  user: ((event: E) => void) | undefined,
  own: (event: E) => void,
): (event: E) => void {
  return (event) => {
    user?.(event);
    if (!event.defaultPrevented) own(event);
  };
}

type Ref<T> = ((el: T) => void) | { current: T | null } | undefined;

/** One `ref` that fills every ref given: function refs are called, object refs get `.current`. */
export function mergeRefs<T>(...refs: Ref<T>[]): (el: T) => void {
  return (el) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    }
  };
}
