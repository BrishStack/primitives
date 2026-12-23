import { expect, test, vi } from 'vitest';
import { composeHandlers, mergeRefs } from '../../src/internal/events.js';

const click = () => new Event('click', { cancelable: true });

test('the user handler runs before the built-in one', () => {
  const order: string[] = [];
  composeHandlers(
    () => order.push('user'),
    () => order.push('own'),
  )(click());
  expect(order).toEqual(['user', 'own']);
});

test('preventDefault in the user handler skips the built-in one', () => {
  const own = vi.fn();
  composeHandlers((event: Event) => event.preventDefault(), own)(click());
  expect(own).not.toHaveBeenCalled();
});

test('the built-in handler runs when there is no user handler', () => {
  const own = vi.fn();
  composeHandlers(undefined, own)(click());
  expect(own).toHaveBeenCalledTimes(1);
});

test('mergeRefs calls function refs and sets object refs', () => {
  const fn = vi.fn();
  const object: { current: HTMLElement | null } = { current: null };
  const el = {} as HTMLElement;
  mergeRefs<HTMLElement>(fn, object, undefined)(el);
  expect(fn).toHaveBeenCalledExactlyOnceWith(el);
  expect(object.current).toBe(el);
});
