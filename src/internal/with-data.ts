/** `props` and `data` in one, with the getters of both, so that they stay reactive. */
export const withData = <P extends object, D extends object>(props: P, data: D) =>
  Object.defineProperties(props, Object.getOwnPropertyDescriptors(data)) as P & D;
