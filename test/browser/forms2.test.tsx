import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { NumberInput } from '../../src/libraries/brishstack/number-input/index.js';
import { PinInput } from '../../src/libraries/brishstack/pin-input/index.js';
import { TagsInput } from '../../src/libraries/brishstack/tags-input/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
});
const mount = () => {
  host = document.body.appendChild(document.createElement('main'));
  dispose = render(
    () => (
      <>
        <NumberInput.Root defaultValue={1} min={0} max={9}>
          <NumberInput.Decrement aria-label="Less">-</NumberInput.Decrement>
          <NumberInput.Input id="num" aria-label="Quantity" />
          <NumberInput.Increment id="more" aria-label="More">
            +
          </NumberInput.Increment>
        </NumberInput.Root>
        <PinInput.Root length={4} aria-label="Code">
          {[0, 1, 2, 3].map((i) => (
            <PinInput.Input index={i} aria-label={`digit ${i + 1}`} />
          ))}
        </PinInput.Root>
        <TagsInput.Root labels={{ remove: (v: string) => `Remove ${v}` }}>
          <TagsInput.List>
            {(value) => (
              <TagsInput.Item value={value}>
                {value}
                <TagsInput.Remove>x</TagsInput.Remove>
              </TagsInput.Item>
            )}
          </TagsInput.List>
          <TagsInput.Input id="tags" aria-label="Tags" />
        </TagsInput.Root>
      </>
    ),
    host,
  );
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => host?.querySelector(s) as T;
const pins = () => [...host!.querySelectorAll<HTMLInputElement>('[aria-label^="digit"]')].map((i) => i.value).join('');

test('typing a number and leaving the field clamps it; holding the button repeats', async () => {
  mount();
  const input = $<HTMLInputElement>('#num');
  await userEvent.clear(input);
  await userEvent.type(input, '42');
  input.blur();
  expect(input.value).toBe('9');
  input.focus();
  await userEvent.keyboard('{Home}');
  expect(input.value).toBe('0');
  const more = $('#more');
  more.dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }));
  await vi.waitFor(() => expect(Number(input.value)).toBeGreaterThan(2), { timeout: 2000 });
  more.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  const stopped = input.value;
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(input.value).toBe(stopped);
});

test('real typing fills the pin box by box, and Backspace walks back', async () => {
  mount();
  $('[aria-label="digit 1"]').focus();
  await userEvent.keyboard('12a34');
  expect(pins()).toBe('1234');
  await userEvent.keyboard('{Backspace}{Backspace}');
  expect(pins()).toBe('12');
});

test('typing tags with Enter and commas, and Backspace removes the last', async () => {
  mount();
  const input = $<HTMLInputElement>('#tags');
  await userEvent.type(input, 'red{Enter}green,blue{Enter}');
  const tags = () => [...host!.querySelectorAll('[data-value]')].map((el) => el.getAttribute('data-value'));
  expect(tags()).toEqual(['red', 'green', 'blue']);
  await userEvent.keyboard('{Backspace}');
  expect(tags()).toEqual(['red', 'green']);
});

test('axe finds no violations', async () => {
  mount();
  await userEvent.type($<HTMLInputElement>('#tags'), 'x{Enter}');
  const results = await axe.run(host!);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});
