import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { createNumberInput, NumberInput } from '../src/libraries/brishstack/number-input/index.js';
import { PinInput } from '../src/libraries/brishstack/pin-input/index.js';
import { TagsInput } from '../src/libraries/brishstack/tags-input/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  vi.useRealTimers();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...host.querySelectorAll<T>(selector)];
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector(selector) as T;
const key = (el: HTMLElement, name: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
const type = (el: HTMLInputElement, text: string) => {
  el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
const blur = (el: HTMLElement) => el.dispatchEvent(new FocusEvent('blur'));

const Num = (props: Record<string, unknown>) => (
  <NumberInput.Root {...props}>
    <NumberInput.Decrement aria-label="Less">-</NumberInput.Decrement>
    <NumberInput.Input aria-label="Quantity" />
    <NumberInput.Increment aria-label="More">+</NumberInput.Increment>
  </NumberInput.Root>
);

test('a number input steps with keys and buttons, within its bounds', () => {
  const onValueChange = vi.fn();
  mount(() => <Num defaultValue={5} min={0} max={10} onValueChange={onValueChange} />);
  const input = $<HTMLInputElement>('input');
  expect([input.getAttribute('role'), input.getAttribute('aria-valuenow'), input.value]).toEqual([
    'spinbutton',
    '5',
    '5',
  ]);
  key(input, 'ArrowUp');
  expect(input.value).toBe('6');
  key(input, 'PageDown');
  expect(input.value).toBe('0');
  key(input, 'End');
  expect(input.value).toBe('10');
  expect(onValueChange).toHaveBeenLastCalledWith(10);
  const [less, more] = all<HTMLButtonElement>('button') as [HTMLButtonElement, HTMLButtonElement];
  expect(more.disabled).toBe(true);
  expect(less.tabIndex).toBe(-1);
  less.click();
  expect(input.value).toBe('9');
});

test('typed text is read on blur: clamped, or cleared if it is not a number', () => {
  const onValueChange = vi.fn();
  mount(() => <Num max={100} onValueChange={onValueChange} />);
  const input = $<HTMLInputElement>('input');
  type(input, '250');
  expect(input.value).toBe('250');
  blur(input);
  expect(input.value).toBe('100');
  type(input, 'abc');
  blur(input);
  expect(input.value).toBe('');
  expect(onValueChange).toHaveBeenLastCalledWith(null);
  expect(input.hasAttribute('aria-valuenow')).toBe(false);
});

test('it reads and writes the digits and separators of its locale', () => {
  const api = createNumberInput({ locale: 'de-DE' });
  expect(api.parse('1.234,5')).toBe(1234.5);
  const bn = createNumberInput({ locale: 'bn-BD' });
  expect(bn.parse('১,২৩৪')).toBe(1234);
  expect(bn.format(2026)).toBe('২,০২৬');
  expect(api.parse('nope')).toBeNull();
});

test('decimal steps do not drift', () => {
  mount(() => <Num defaultValue={0.1} step={0.1} />);
  const input = $<HTMLInputElement>('input');
  key(input, 'ArrowUp');
  key(input, 'ArrowUp');
  expect(input.value).toBe('0.3');
});

const Pin = (props: Record<string, unknown>) => (
  <form>
    <PinInput.Root length={4} name="otp" {...props}>
      <PinInput.Input index={0} aria-label="1" />
      <PinInput.Input index={1} aria-label="2" />
      <PinInput.Input index={2} aria-label="3" />
      <PinInput.Input index={3} aria-label="4" />
    </PinInput.Root>
  </form>
);
const pins = () => all<HTMLInputElement>('input[aria-label]').map((i) => i.value);

test('a pin input moves on as you type, takes only digits, and reports completion', () => {
  const onComplete = vi.fn();
  mount(() => <Pin onComplete={onComplete} />);
  const [a, b] = all<HTMLInputElement>('input[aria-label]') as [HTMLInputElement, HTMLInputElement];
  expect(a.getAttribute('autocomplete')).toBe('one-time-code');
  expect(a.getAttribute('inputmode')).toBe('numeric');
  a.focus();
  type(a, 'x');
  expect(pins()).toEqual(['', '', '', '']);
  type(a, '1');
  expect(document.activeElement).toBe(b);
  type(b, '234');
  expect(pins()).toEqual(['1', '2', '3', '4']);
  expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234');
  expect(new FormData($<HTMLFormElement>('form')).get('otp')).toBe('1234');
});

test('pasting fills from the start, and Backspace walks back', () => {
  mount(() => <Pin />);
  const inputs = all<HTMLInputElement>('input[aria-label]');
  const paste = new Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData?: unknown };
  paste.clipboardData = { getData: () => '98-7' };
  inputs[0]!.dispatchEvent(paste);
  expect(pins()).toEqual(['9', '8', '7', '']);
  inputs[3]!.focus();
  key(inputs[3]!, 'Backspace');
  expect(pins()).toEqual(['9', '8', '', '']);
  expect(document.activeElement).toBe(inputs[2]);
  key(inputs[2]!, 'ArrowLeft');
  expect(document.activeElement).toBe(inputs[1]);
});

const Tags = (props: Record<string, unknown>) => (
  <form>
    <TagsInput.Root name="tag" labels={{ remove: (value: string) => `Remove ${value}` }} {...props}>
      <TagsInput.List>
        {(value) => (
          <TagsInput.Item value={value}>
            {value}
            <TagsInput.Remove>x</TagsInput.Remove>
          </TagsInput.Item>
        )}
      </TagsInput.List>
      <TagsInput.Input aria-label="Tags" />
    </TagsInput.Root>
  </form>
);
const tags = () => new FormData($<HTMLFormElement>('form')).getAll('tag');

test('tags are added with Enter or a comma, not twice, and removed with Backspace or the button', () => {
  const onValueChange = vi.fn();
  mount(() => <Tags onValueChange={onValueChange} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  type(input, ' one ');
  key(input, 'Enter');
  type(input, 'two,');
  type(input, 'one');
  key(input, 'Enter');
  expect(tags()).toEqual(['one', 'two']);
  expect(input.value).toBe('');
  expect(onValueChange).toHaveBeenLastCalledWith(['one', 'two']);
  expect($('button').getAttribute('aria-label')).toBe('Remove one');
  $('button').click();
  expect(tags()).toEqual(['two']);
  key(input, 'Backspace');
  expect(tags()).toEqual([]);
});

test('a limit stops more tags, and pasted text splits into tags', () => {
  const [value, setValue] = signal<string[]>([]);
  mount(() => <Tags value={value()} onValueChange={setValue} max={3} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  const paste = new Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData?: unknown };
  paste.clipboardData = { getData: () => 'a, b, c, d' };
  input.dispatchEvent(paste);
  expect(tags()).toEqual(['a', 'b', 'c']);
});

const pasteInto = (el: HTMLElement, text: string) => {
  const paste = new Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData?: unknown };
  paste.clipboardData = { getData: () => text };
  el.dispatchEvent(paste);
};

/** One key, as a browser reports it. */
const press = (el: HTMLInputElement, data: string) => {
  el.value += data;
  el.dispatchEvent(new InputEvent('input', { bubbles: true, data, inputType: 'insertText' }));
};

test('what finds no room stays in the field, however it was entered', () => {
  mount(() => <Tags defaultValue={['tea', 'milk']} max={3} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  pasteInto(input, 'tea, rice, salt, oil, salt,');
  expect(tags()).toEqual(['tea', 'milk', 'rice']);
  expect(input.value).toBe('salt,oil');
  input.value = '';
  for (const key of 'green tea,oil,') press(input, key);
  expect(input.value).toBe('green tea,oil,');
  key(input, 'Enter');
  expect(input.value).toBe('green tea,oil,');
  // A repeat is not a loss.
  type(input, 'rice,');
  expect(input.value).toBe('');
});

test('pasting leaves what was typed before it, with what found no room after it', () => {
  mount(() => <Tags max={1} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  input.value = 'half';
  pasteInto(input, 'a,b,c');
  expect(tags()).toEqual(['a']);
  expect(input.value).toBe('half,b,c');
});

test.each([',', ' ', ' -- '])('what stayed becomes the same tags once there is room, delimiter "%s"', (delimiter) => {
  mount(() => <Tags defaultValue={['x', 'y']} max={2} delimiter={delimiter} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  pasteInto(input, ['a@x.com', 'b@x.com', 'c@x.com'].join(delimiter));
  expect(input.value).toBe(['a@x.com', 'b@x.com', 'c@x.com'].join(delimiter));
  $('button').click();
  key(input, 'Enter');
  expect(tags()).toEqual(['y', 'a@x.com']);
  expect(input.value).toBe(['b@x.com', 'c@x.com'].join(delimiter));
  $('button').click();
  $('button').click();
  // Half a word is no tag, and neither is one that is being deleted: only a delimiter ends one.
  press(input, 'm');
  input.value = input.value.slice(0, -1);
  input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
  expect(tags()).toEqual([]);
  for (const key of delimiter) press(input, key);
  expect(tags()).toEqual(['b@x.com', 'c@x.com']);
  expect(input.value).toBe('');
});

test('a parent that takes the tags later does not leave them in the field too', () => {
  mount(() => <Tags value={[]} max={1} />);
  const input = $<HTMLInputElement>('input[aria-label]');
  pasteInto(input, 'a,b');
  expect(input.value).toBe('b');
});
