import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Tabs } from '../src/libraries/brishstack/tabs/index.js';
import { ToggleGroup } from '../src/libraries/brishstack/toggle-group/index.js';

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
const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];
const tabs = () => all('[role="tab"]');
const panels = () => all('[role="tabpanel"]').map((el) => el.textContent);

const Three = (props: Record<string, unknown>) => (
  <Tabs.Root defaultValue="one" {...props}>
    <Tabs.List aria-label="Sections">
      <Tabs.Trigger value="one">One</Tabs.Trigger>
      <Tabs.Trigger value="two">Two</Tabs.Trigger>
      <Tabs.Trigger value="off" disabled>
        Off
      </Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="one">first</Tabs.Content>
    <Tabs.Content value="two">second</Tabs.Content>
  </Tabs.Root>
);

test('the selected tab is one tab stop, and its panel is linked both ways', () => {
  mount(() => <Three />);
  const [one, two] = tabs() as [HTMLElement, HTMLElement];
  const panel = all('[role="tabpanel"]')[0] as HTMLElement;
  expect(one.getAttribute('aria-selected')).toBe('true');
  expect(two.getAttribute('aria-selected')).toBe('false');
  expect([one.tabIndex, two.tabIndex]).toEqual([0, -1]);
  expect(one.getAttribute('aria-controls')).toBe(panel.id);
  expect(two.hasAttribute('aria-controls')).toBe(false);
  expect(panel.getAttribute('aria-labelledby')).toBe(one.id);
  expect(panel.getAttribute('tabindex')).toBe('0');
});

test('clicking a tab shows its panel; a disabled one does nothing', () => {
  const onValueChange = vi.fn();
  mount(() => <Three onValueChange={onValueChange} />);
  (tabs()[1] as HTMLElement).click();
  expect(panels()).toEqual(['second']);
  expect(onValueChange).toHaveBeenLastCalledWith('two');
  (tabs()[2] as HTMLElement).click();
  expect(panels()).toEqual(['second']);
});

test('the owner of value decides', () => {
  const [value, setValue] = signal('two');
  mount(() => <Three value={value()} />);
  expect(panels()).toEqual(['second']);
  (tabs()[0] as HTMLElement).click();
  expect(panels()).toEqual(['second']);
  setValue('one');
  expect(panels()).toEqual(['first']);
});

test('orientation is on the list, and ids survive a value with spaces', () => {
  mount(() => (
    <Tabs.Root defaultValue="my tab" orientation="vertical">
      <Tabs.List aria-label="x">
        <Tabs.Trigger value="my tab">a</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="my tab">a</Tabs.Content>
    </Tabs.Root>
  ));
  expect(all('[role="tablist"]')[0]?.getAttribute('aria-orientation')).toBe('vertical');
  expect(tabs()[0]?.id).not.toContain(' ');
});

const Group = (props: Record<string, unknown>) => (
  <ToggleGroup.Root aria-label="Align" {...props}>
    <ToggleGroup.Item value="left">L</ToggleGroup.Item>
    <ToggleGroup.Item value="center">C</ToggleGroup.Item>
    <ToggleGroup.Item value="right">R</ToggleGroup.Item>
  </ToggleGroup.Root>
);
const pressed = () => all('button').map((b) => b.getAttribute('aria-pressed'));
const tabStops = () => all('button').map((b) => b.tabIndex);

test('a single group presses one at a time and can release it', () => {
  const onValueChange = vi.fn();
  mount(() => <Group onValueChange={onValueChange} />);
  const [l, c] = all('button') as [HTMLElement, HTMLElement];
  expect(all('[role="group"]')[0]?.getAttribute('aria-label')).toBe('Align');
  expect(tabStops()).toEqual([0, -1, -1]);
  l.click();
  c.click();
  expect(pressed()).toEqual(['false', 'true', 'false']);
  expect(onValueChange).toHaveBeenLastCalledWith('center');
  c.click();
  expect(pressed()).toEqual(['false', 'false', 'false']);
  expect(onValueChange).toHaveBeenLastCalledWith('');
});

test('a multiple group presses any number', () => {
  const onValueChange = vi.fn();
  mount(() => <Group type="multiple" onValueChange={onValueChange} />);
  const [l, , r] = all('button') as [HTMLElement, HTMLElement, HTMLElement];
  l.click();
  r.click();
  expect(pressed()).toEqual(['true', 'false', 'true']);
  expect(onValueChange).toHaveBeenLastCalledWith(['left', 'right']);
});

test('the pressed item is the tab stop, and focus moves it', () => {
  mount(() => <Group defaultValue="right" />);
  expect(tabStops()).toEqual([-1, -1, 0]);
  (all('button')[1] as HTMLElement).focus();
  expect(tabStops()).toEqual([-1, 0, -1]);
});

test('disabled disables every item', () => {
  mount(() => <Group disabled />);
  expect(all('button').every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
});
