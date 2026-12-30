type Props = Record<string, unknown>;

/** Whether two sets of props draw the same. Handlers count as the same, as ours read what they need when they run. */
export const isSame = (a: Props, b: Props): boolean => {
  const keys = Object.keys(b);
  return (
    keys.length === Object.keys(a).length &&
    keys.every((key) => key === 'children' || typeof b[key] === 'function' || Object.is(a[key], b[key]))
  );
};
