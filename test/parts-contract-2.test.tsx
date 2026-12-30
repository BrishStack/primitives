import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import {
  Accordion,
  Checkbox,
  Collapsible,
  Progress,
  Switch,
  Tabs,
  Toggle,
  ToggleGroup,
} from '../src/libraries/brishstack/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => host?.querySelector(selector) as T;

test('a part used outside its Root says where it belongs', () => {
  const cases: [() => unknown, RegExp][] = [
    [() => <Accordion.Item value="a">x</Accordion.Item>, /Accordion\.Root/],
    [() => <Accordion.Trigger>x</Accordion.Trigger>, /Accordion\.Item/],
    [() => <Collapsible.Trigger>x</Collapsible.Trigger>, /Collapsible\.Root/],
    [() => <Checkbox.Indicator />, /Checkbox\.Root/],
    [() => <Switch.Thumb />, /Switch\.Root/],
    [() => <Progress.Indicator />, /Progress\.Root/],
    [() => <Tabs.List />, /Tabs\.Root/],
    [() => <ToggleGroup.Item value="a">x</ToggleGroup.Item>, /ToggleGroup\.Root/],
  ];
  for (const [view, message] of cases) expect(() => mount(view), String(message)).toThrow(message);
});

test('disabled and required reach the control, its parts and the form', () => {
  mount(() => (
    <form>
      <Switch.Root disabled required name="s" defaultChecked aria-label="s">
        <Switch.Thumb />
      </Switch.Root>
      <Checkbox.Root disabled required name="c" defaultChecked aria-label="c">
        <Checkbox.Indicator>x</Checkbox.Indicator>
      </Checkbox.Root>
    </form>
  ));
  for (const button of host!.querySelectorAll('button')) {
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-required')).toBe('true');
    expect(button.hasAttribute('data-disabled')).toBe(true);
    expect(button.querySelector('span')?.hasAttribute('data-disabled')).toBe(true);
  }
  for (const input of host!.querySelectorAll('input')) {
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
  }
  // A disabled control sends nothing, as a native one would.
  expect([...new FormData($<HTMLFormElement>('form')).keys()]).toEqual([]);
});

test('a button part rendered as another tag has no type attribute', () => {
  mount(() => (
    <>
      <Toggle as="a" id="toggle">
        t
      </Toggle>
      <Collapsible.Root>
        <Collapsible.Trigger as="a" id="collapsible">
          c
        </Collapsible.Trigger>
      </Collapsible.Root>
      <Tabs.Root defaultValue="a">
        <Tabs.List>
          <Tabs.Trigger value="a" as="a" id="tab">
            a
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
      <ToggleGroup.Root>
        <ToggleGroup.Item value="a" as="a">
          g
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      <Switch.Root as="a" id="switch" />
      <Checkbox.Root as="a" id="checkbox" />
    </>
  ));
  for (const link of host!.querySelectorAll('a')) expect(link.hasAttribute('type'), link.id).toBe(false);
});
