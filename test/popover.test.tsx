import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Popover } from '../src/libraries/brishstack/popover/index.js';

let host: HTMLElement;
let dispose: () => void;
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  dispose();
  host.remove();
  document.body.textContent = '';
  vi.restoreAllMocks();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const content = () => document.querySelector('[role="dialog"]') as HTMLElement | null;

test('the trigger toggles it, and it is a non-modal dialog named by the trigger', () => {
  mount(() => (
    <Popover.Root>
      <Popover.Trigger>Filters</Popover.Trigger>
      <Popover.Content>body</Popover.Content>
    </Popover.Root>
  ));
  const trigger = $('button');
  expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
  trigger.click();
  const dialog = content() as HTMLElement;
  expect(dialog.hasAttribute('aria-modal')).toBe(false);
  expect(dialog.getAttribute('aria-labelledby')).toBe(trigger.id);
  expect(dialog.getAttribute('data-placement')).toBe('bottom');
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  trigger.click();
  expect(content()).toBeNull();
});

test('your own label wins over the trigger', () => {
  mount(() => (
    <Popover.Root defaultOpen>
      <Popover.Trigger>Filters</Popover.Trigger>
      <Popover.Content aria-label="Filter options">body</Popover.Content>
    </Popover.Root>
  ));
  const dialog = content() as HTMLElement;
  expect(dialog.getAttribute('aria-label')).toBe('Filter options');
  expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
});

test('it does not ask for a Title', () => {
  mount(() => (
    <Popover.Root defaultOpen>
      <Popover.Trigger>Filters</Popover.Trigger>
      <Popover.Content>body</Popover.Content>
    </Popover.Root>
  ));
  return Promise.resolve().then(() => expect(console.warn).not.toHaveBeenCalled());
});

test('Close closes it', () => {
  mount(() => (
    <Popover.Root defaultOpen>
      <Popover.Trigger>Filters</Popover.Trigger>
      <Popover.Content>
        <Popover.Close id="x">x</Popover.Close>
      </Popover.Content>
    </Popover.Root>
  ));
  $('#x').click();
  expect(content()).toBeNull();
});
