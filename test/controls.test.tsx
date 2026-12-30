import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Checkbox } from '../src/libraries/brishstack/checkbox/index.js';
import { Switch } from '../src/libraries/brishstack/switch/index.js';
import { Toggle } from '../src/libraries/brishstack/toggle/index.js';

let host: HTMLElement;
let dispose: () => void;
afterEach(() => {
  dispose();
  host.remove();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector(selector) as T;

test('Toggle is a button that says whether it is pressed', () => {
  const onPressedChange = vi.fn();
  mount(() => (
    <Toggle onPressedChange={onPressedChange} aria-label="Bold">
      B
    </Toggle>
  ));
  const button = $('button');
  expect(button.getAttribute('type')).toBe('button');
  expect(button.getAttribute('aria-pressed')).toBe('false');
  expect(button.getAttribute('data-state')).toBe('off');
  button.click();
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(button.getAttribute('data-state')).toBe('on');
  expect(onPressedChange).toHaveBeenLastCalledWith(true);
});

test('Toggle follows its owner, and a disabled one does nothing', () => {
  const [pressed, setPressed] = signal(false);
  mount(() => (
    <>
      <Toggle pressed={pressed()} id="owned">
        x
      </Toggle>
      <Toggle disabled id="off">
        y
      </Toggle>
    </>
  ));
  $('#owned').click();
  expect($('#owned').getAttribute('aria-pressed')).toBe('false');
  setPressed(true);
  expect($('#owned').getAttribute('aria-pressed')).toBe('true');
  $('#off').click();
  expect($('#off').getAttribute('aria-pressed')).toBe('false');
  expect($<HTMLButtonElement>('#off').disabled).toBe(true);
  expect($('#off').hasAttribute('data-disabled')).toBe(true);
});

test('a preventDefault in your handler stops the toggle', () => {
  mount(() => <Toggle onClick={(event: Event) => event.preventDefault()}>x</Toggle>);
  $('button').click();
  expect($('button').getAttribute('aria-pressed')).toBe('false');
});

test('Switch has role switch, a thumb, and submits with a form when named', () => {
  const onCheckedChange = vi.fn();
  mount(() => (
    <form>
      <Switch.Root name="wifi" onCheckedChange={onCheckedChange} aria-label="Wi-Fi">
        <Switch.Thumb />
      </Switch.Root>
    </form>
  ));
  const button = $('button');
  expect(button.getAttribute('role')).toBe('switch');
  expect(button.getAttribute('aria-checked')).toBe('false');
  const data = () => new FormData($<HTMLFormElement>('form')).get('wifi');
  expect(data()).toBeNull();
  button.click();
  expect(button.getAttribute('aria-checked')).toBe('true');
  expect($('button > span').getAttribute('data-state')).toBe('checked');
  expect(data()).toBe('on');
  expect(onCheckedChange).toHaveBeenLastCalledWith(true);
});

test('Switch without a name adds nothing to a form', () => {
  mount(() => (
    <form>
      <Switch.Root aria-label="x" />
    </form>
  ));
  expect(host.querySelector('input')).toBeNull();
});

test('Checkbox is checked, unchecked or mixed, and a click resolves mixed to checked', () => {
  const [checked, setChecked] = signal<boolean | 'indeterminate'>('indeterminate');
  mount(() => (
    <Checkbox.Root checked={checked()} onCheckedChange={setChecked} name="all" value="yes" aria-label="All">
      <Checkbox.Indicator>*</Checkbox.Indicator>
    </Checkbox.Root>
  ));
  const box = $('button');
  expect(box.getAttribute('role')).toBe('checkbox');
  expect(box.getAttribute('aria-checked')).toBe('mixed');
  expect(box.textContent).toBe('*');
  box.click();
  expect(box.getAttribute('aria-checked')).toBe('true');
  box.click();
  expect(box.getAttribute('aria-checked')).toBe('false');
  expect(box.textContent).toBe('');
});

test('Checkbox sends its value only while checked', () => {
  mount(() => (
    <form>
      <Checkbox.Root name="terms" value="accepted" aria-label="Terms" />
    </form>
  ));
  const data = () => new FormData($<HTMLFormElement>('form')).get('terms');
  expect(data()).toBeNull();
  $('button').click();
  expect(data()).toBe('accepted');
});
