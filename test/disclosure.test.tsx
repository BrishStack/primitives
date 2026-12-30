import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Accordion } from '../src/libraries/brishstack/accordion/index.js';
import { Collapsible } from '../src/libraries/brishstack/collapsible/index.js';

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
const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];

test('Collapsible shows and hides its content and says which', () => {
  const onOpenChange = vi.fn();
  mount(() => (
    <Collapsible.Root onOpenChange={onOpenChange}>
      <Collapsible.Trigger>More</Collapsible.Trigger>
      <Collapsible.Content>details</Collapsible.Content>
    </Collapsible.Root>
  ));
  const trigger = $('button');
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
  expect(host.textContent).toBe('More');
  trigger.click();
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  const content = $('[id$="-content"]');
  expect(host.textContent).toBe('Moredetails');
  expect(trigger.getAttribute('aria-controls')).toBe(content.id);
  expect(content.style.getPropertyValue('--bs-collapsible-content-height')).toMatch(/px$/);
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
});

test('a disabled Collapsible does not open', () => {
  mount(() => (
    <Collapsible.Root disabled>
      <Collapsible.Trigger>More</Collapsible.Trigger>
      <Collapsible.Content>details</Collapsible.Content>
    </Collapsible.Root>
  ));
  $('button').click();
  expect(host.textContent).toBe('More');
  expect($<HTMLButtonElement>('button').disabled).toBe(true);
});

const Items = (props: Record<string, unknown>) => (
  <Accordion.Root {...props}>
    <Accordion.Item value="a">
      <Accordion.Header>
        <Accordion.Trigger>A</Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content>about a</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="b">
      <Accordion.Header>
        <Accordion.Trigger>B</Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content>about b</Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);
const open = () => all('[role="region"]').map((el) => el.textContent);

test('a single accordion keeps one open; its content is a region named by the trigger', () => {
  mount(() => <Items />);
  const [a, b] = all('button') as [HTMLElement, HTMLElement];
  a.click();
  expect(open()).toEqual(['about a']);
  const region = $('[role="region"]');
  expect(region.getAttribute('aria-labelledby')).toBe(a.id);
  b.click();
  expect(open()).toEqual(['about b']);
  b.click();
  expect(open()).toEqual(['about b']);
  expect(b.getAttribute('aria-disabled')).toBe('true');
});

test('collapsible lets the open item close', () => {
  mount(() => <Items collapsible />);
  const a = all('button')[0] as HTMLElement;
  a.click();
  expect(a.hasAttribute('aria-disabled')).toBe(false);
  a.click();
  expect(open()).toEqual([]);
});

test('multiple keeps as many open as you like, and reports them all', () => {
  const onValueChange = vi.fn();
  mount(() => <Items type="multiple" onValueChange={onValueChange} />);
  const [a, b] = all('button') as [HTMLElement, HTMLElement];
  a.click();
  b.click();
  expect(open()).toEqual(['about a', 'about b']);
  expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
  a.click();
  expect(open()).toEqual(['about b']);
});

test('the owner of value decides', () => {
  const [value, setValue] = signal('b');
  mount(() => <Items value={value()} />);
  expect(open()).toEqual(['about b']);
  (all('button')[0] as HTMLElement).click();
  expect(open()).toEqual(['about b']);
  setValue('a');
  expect(open()).toEqual(['about a']);
});

test('arrows still move to and from the open header that cannot be closed', () => {
  mount(() => <Items />);
  const [a, b] = all('button') as [HTMLElement, HTMLElement];
  a.click();
  expect(a.getAttribute('aria-disabled')).toBe('true');
  const press = (from: HTMLElement, key: string) => {
    from.focus();
    from.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    return document.activeElement;
  };
  expect(press(a, 'ArrowDown')).toBe(b);
  expect(press(b, 'ArrowUp')).toBe(a);
});
