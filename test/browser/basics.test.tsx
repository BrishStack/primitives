import { render } from '@brishstack/web';
import axe from 'axe-core';
import { expect, test } from 'vitest';
import { Label } from '../../src/libraries/brishstack/label/index.js';
import { Progress } from '../../src/libraries/brishstack/progress/index.js';
import { Separator } from '../../src/libraries/brishstack/separator/index.js';
import { VisuallyHidden } from '../../src/libraries/brishstack/visually-hidden/index.js';

test('the simple widgets have no axe violations, and VisuallyHidden is out of sight', async () => {
  const host = document.body.appendChild(document.createElement('main'));
  const dispose = render(
    () => (
      <>
        <Label for="n">Name</Label>
        <input id="n" />
        <Separator />
        <Progress.Root value={30} aria-label="Upload">
          <Progress.Indicator />
        </Progress.Root>
        <button type="button">
          <span aria-hidden="true">x</span>
          <VisuallyHidden>Close</VisuallyHidden>
        </button>
      </>
    ),
    host,
  );
  const hidden = host.querySelector('button span:last-child') as HTMLElement;
  expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  const results = await axe.run(host);
  expect(results.violations.map((v) => v.id)).toEqual([]);
  dispose();
  host.remove();
});
