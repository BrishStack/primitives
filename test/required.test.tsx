import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { DateField } from '../src/libraries/brishstack/date-field/index.js';
import { PinInput } from '../src/libraries/brishstack/pin-input/index.js';
import { TagsInput } from '../src/libraries/brishstack/tags-input/index.js';
import { TimeField } from '../src/libraries/brishstack/time-field/index.js';

let dispose: () => void;
afterEach(() => {
  dispose();
  document.body.textContent = '';
});
const form = (view: () => unknown) => {
  dispose = render(() => <form>{view() as never}</form>, document.body.appendChild(document.createElement('div')));
  return document.querySelector('form') as HTMLFormElement;
};
const code = [0, 1].map((index) => index);
const pin = (props: object) => () => (
  <PinInput.Root length={2} name="it" {...props}>
    {code.map((index) => (
      <PinInput.Input index={index} aria-label={`Digit ${index + 1}`} />
    ))}
  </PinInput.Root>
);
const tags = (props: object) => () => (
  <TagsInput.Root name="it" labels={{ remove: (tag) => `Remove ${tag}` }} {...props}>
    <TagsInput.Input aria-label="Tags" />
  </TagsInput.Root>
);

test.each([
  ['PinInput', pin, '12', ['12']],
  ['TagsInput', tags, ['a', 'b'], ['a', 'b']],
  [
    'DateField',
    (p: object) => () => <DateField.Root name="it" {...p} />,
    { year: 2026, month: 12, day: 24 },
    ['2026-12-24'],
  ],
  [
    'TimeField',
    (p: object) => () => <TimeField.Root name="it" {...p} />,
    { hour: 9, minute: 5, second: 0 },
    ['09:05:00'],
  ],
] as const)('%s: required stops an empty form only, and disabled sends nothing', (_, view, value, sent) => {
  expect(form(view({ required: true })).checkValidity()).toBe(false);
  dispose();
  expect(form(view({})).checkValidity()).toBe(true);
  dispose();
  const full = form(view({ required: true, defaultValue: value }));
  expect(full.checkValidity()).toBe(true);
  expect(new FormData(full).getAll('it')).toEqual(sent);
  dispose();
  const off = form(view({ required: true, disabled: true, defaultValue: value }));
  expect(off.checkValidity()).toBe(true);
  expect(new FormData(off).has('it')).toBe(false);
});
