import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Checkbox } from '../../src/libraries/brishstack/checkbox/index.js';
import { Switch } from '../../src/libraries/brishstack/switch/index.js';
import { Toggle } from '../../src/libraries/brishstack/toggle/index.js';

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
      <form>
        <Toggle id="t" aria-label="Bold">
          B
        </Toggle>
        <label for="s">Wi-Fi</label>
        <Switch.Root id="s" name="wifi">
          <Switch.Thumb />
        </Switch.Root>
        <label for="c">Terms</label>
        <Checkbox.Root id="c" name="terms">
          <Checkbox.Indicator>*</Checkbox.Indicator>
        </Checkbox.Root>
      </form>
    ),
    host,
  );
};
const $ = (selector: string) => host?.querySelector(selector) as HTMLElement;

test('Space toggles all three; Enter toggles the switch and the toggle, not the checkbox', async () => {
  mount();
  for (const [id, attr] of [
    ['#t', 'aria-pressed'],
    ['#s', 'aria-checked'],
    ['#c', 'aria-checked'],
  ] as const) {
    $(id).focus();
    await userEvent.keyboard(' ');
    expect($(id).getAttribute(attr), id).toBe('true');
  }
  $('#s').focus();
  await userEvent.keyboard('{Enter}');
  expect($('#s').getAttribute('aria-checked')).toBe('false');
  $('#t').focus();
  await userEvent.keyboard('{Enter}');
  expect($('#t').getAttribute('aria-pressed')).toBe('false');
  $('#c').focus();
  await userEvent.keyboard('{Enter}');
  expect($('#c').getAttribute('aria-checked')).toBe('true');
});

test('clicking the label works, and the hidden input is out of sight and out of the tab order', async () => {
  mount();
  await userEvent.click($('label[for="s"]'));
  expect($('#s').getAttribute('aria-checked')).toBe('true');
  await userEvent.click($('label[for="c"]'));
  expect($('#c').getAttribute('aria-checked')).toBe('true');
  for (const input of host!.querySelectorAll('input')) {
    expect(input.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(input.tabIndex).toBe(-1);
    expect(input.getAttribute('aria-hidden')).toBe('true');
  }
});

test('axe finds no violations', async () => {
  mount();
  const results = await axe.run(host!);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});
