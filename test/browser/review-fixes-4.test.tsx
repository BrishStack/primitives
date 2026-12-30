import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { AspectRatio } from '../../src/libraries/brishstack/aspect-ratio/index.js';
import { Command } from '../../src/libraries/brishstack/command/index.js';
import { Menubar } from '../../src/libraries/brishstack/menubar/index.js';
import { PinInput } from '../../src/libraries/brishstack/pin-input/index.js';
import { Splitter } from '../../src/libraries/brishstack/splitter/index.js';
import { TagsInput } from '../../src/libraries/brishstack/tags-input/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;

test('an object style is kept beside the part’s own', () => {
  mount(() => <AspectRatio ratio={2} style={{ maxWidth: '100px', '--tone': 'red' }} id="box" />);
  expect($('#box').style.maxWidth).toBe('100px');
  expect($('#box').style.getPropertyValue('--tone')).toBe('red');
  expect($('#box').style.aspectRatio).toBe('2 / 1');
});

test('a menu trigger keeps the id it is given, and still names its menu', async () => {
  mount(() => (
    <Menubar.Root aria-label="bar">
      <Menubar.Menu value="file">
        <Menubar.Trigger id="file-menu">File</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>New</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar.Root>
  ));
  await userEvent.click($('#file-menu'));
  await vi.waitFor(() => expect($('[role="menu"]').getAttribute('aria-labelledby')).toBe('file-menu'));
});

test('arrows in right-to-left code boxes follow the boxes', async () => {
  mount(() => (
    <div dir="rtl">
      <PinInput.Root length={2} aria-label="code">
        <PinInput.Input index={0} aria-label="one" />
        <PinInput.Input index={1} aria-label="two" />
      </PinInput.Root>
    </div>
  ));
  $('[aria-label="one"]').focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(document.activeElement?.getAttribute('aria-label')).toBe('two');
});

test('a command list the app filters itself can say nothing matched', async () => {
  const [items, setItems] = signal(['a']);
  mount(() => (
    <Command.Root label="c" filter={() => true}>
      <Command.Input />
      <Command.List>
        {items().map((item) => (
          <Command.Item value={item}>{item}</Command.Item>
        ))}
      </Command.List>
      <Command.Empty>Nothing</Command.Empty>
    </Command.Root>
  ));
  expect($('[role="status"]').textContent).toBe('');
  await userEvent.type($('input'), 'z');
  setItems([]);
  await vi.waitFor(() => expect($('[role="status"]').textContent).toBe('Nothing'));
});

test('text that cannot become a tag stays to be edited', async () => {
  mount(() => (
    <TagsInput.Root max={1} defaultValue={['x']}>
      <TagsInput.Input aria-label="tags" />
    </TagsInput.Root>
  ));
  await userEvent.type($('input'), 'second{Enter}');
  expect(($('input') as HTMLInputElement).value).toBe('second');
});

test('a first panel that is hidden and shown again keeps its size', async () => {
  const [shown, setShown] = signal(true);
  mount(() => (
    <Splitter.Root defaultSize={30}>
      {shown() && <Splitter.Panel data-a="">a</Splitter.Panel>}
      <Splitter.Handle aria-label="size" />
      <Splitter.Panel>b</Splitter.Panel>
    </Splitter.Root>
  ));
  setShown(false);
  await vi.waitFor(() => expect(document.querySelector('[data-a]')).toBeNull());
  setShown(true);
  await vi.waitFor(() => expect($('[data-a]').style.flexBasis).toBe('30%'));
});
