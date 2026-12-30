import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { Label } from '../src/libraries/brishstack/label/index.js';
import { Progress } from '../src/libraries/brishstack/progress/index.js';
import { Separator } from '../src/libraries/brishstack/separator/index.js';
import { VisuallyHidden } from '../src/libraries/brishstack/visually-hidden/index.js';

let host: HTMLElement;
let dispose: () => void;
afterEach(() => {
  dispose();
  host.remove();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
  return host.firstElementChild as HTMLElement;
};

test('VisuallyHidden takes no room but stays in the page for screen readers', () => {
  const el = mount(() => <VisuallyHidden style="color: red">Loading</VisuallyHidden>);
  expect(el.textContent).toBe('Loading');
  expect(el.style.position).toBe('absolute');
  expect(el.style.overflow).toBe('hidden');
  expect(el.style.color).toBe('red');
  expect(el.hasAttribute('aria-hidden')).toBe(false);
});

test('Separator says its orientation; a decorative one is silent', () => {
  const horizontal = mount(() => <Separator />);
  expect(horizontal.getAttribute('role')).toBe('separator');
  expect(horizontal.hasAttribute('aria-orientation')).toBe(false);
  expect(horizontal.getAttribute('data-orientation')).toBe('horizontal');
  dispose();
  host.remove();
  const vertical = mount(() => <Separator orientation="vertical" />);
  expect(vertical.getAttribute('aria-orientation')).toBe('vertical');
  dispose();
  host.remove();
  const decorative = mount(() => <Separator decorative />);
  expect(decorative.getAttribute('role')).toBe('none');
});

test('Label points at its control and stops double-click selecting its text', () => {
  const label = mount(() => <Label for="name">Name</Label>);
  expect(label.getAttribute('for')).toBe('name');
  const once = new MouseEvent('mousedown', { detail: 1, bubbles: true, cancelable: true });
  label.dispatchEvent(once);
  const twice = new MouseEvent('mousedown', { detail: 2, bubbles: true, cancelable: true });
  label.dispatchEvent(twice);
  expect(once.defaultPrevented).toBe(false);
  expect(twice.defaultPrevented).toBe(true);
});

test('Progress reports its value, completion and the unknown state', () => {
  const [value, setValue] = signal<number | undefined>(undefined);
  const el = mount(() => (
    <Progress.Root value={value()} max={50} aria-label="Upload">
      <Progress.Indicator />
    </Progress.Root>
  ));
  expect(el.getAttribute('role')).toBe('progressbar');
  expect(el.getAttribute('aria-valuemin')).toBe('0');
  expect(el.getAttribute('aria-valuemax')).toBe('50');
  expect(el.hasAttribute('aria-valuenow')).toBe(false);
  expect(el.getAttribute('data-state')).toBe('indeterminate');
  setValue(25);
  expect(el.getAttribute('aria-valuenow')).toBe('25');
  expect(el.getAttribute('aria-valuetext')).toBe('50%');
  expect(el.getAttribute('data-state')).toBe('loading');
  setValue(80);
  expect(el.getAttribute('aria-valuenow')).toBe('50');
  expect(el.getAttribute('data-state')).toBe('complete');
  expect((el.firstElementChild as HTMLElement).getAttribute('data-state')).toBe('complete');
});

test('Progress text is yours to word', () => {
  const el = mount(() => (
    <Progress.Root value={1} max={3} getValueLabel={(v, max) => `${v} of ${max} files`} aria-label="x" />
  ));
  expect(el.getAttribute('aria-valuetext')).toBe('1 of 3 files');
});
