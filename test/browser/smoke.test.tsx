import { render } from '@brishstack/web';
import { expect, test } from 'vitest';

test('JSX compiles and renders in a real browser', () => {
  const host = document.body.appendChild(document.createElement('div'));
  const dispose = render(() => <div data-x="1" />, host);
  expect(host.querySelector('[data-x="1"]')).not.toBeNull();
  dispose();
  host.remove();
});
