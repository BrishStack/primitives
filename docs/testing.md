# Testing

Test what people do: press a button, look for the window. The parts have roles and names, so a test finds them the way a screen reader does.

## Set it up

```sh
npm install --save-dev vitest happy-dom
```

```ts vite.config.ts check=no
import brishstack from '@brishstack/compiler/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [brishstack()],
  test: { environment: 'happy-dom' },
});
```

`happy-dom` is a page without a browser. It is fast, and it is enough for states, names and clicks.

The examples below are the test file of this package, so they run at each change of it.

## Draw it, and clean up

```tsx test/testing-guide.test.tsx check=no
let clean = () => {};
const show = (what: () => Renderable) => {
  const page = document.body.appendChild(document.createElement('main'));
  const dispose = render(what, page);
  clean = () => {
    dispose();
    page.remove();
  };
};
afterEach(() => clean());

const find = (role: string) => document.querySelector<HTMLElement>(`[role="${role}"]`);
```

Look in the whole `document`, not in your own element: windows, menus and lists stand at the end of the page.

## A window

```tsx test/testing-guide.test.tsx check=no
test('asks before it deletes', () => {
  const remove = vi.fn();
  show(() => (
    <AlertDialog.Root>
      <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Title>Delete this order?</AlertDialog.Title>
        <AlertDialog.Description>It cannot come back.</AlertDialog.Description>
        <AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
        <AlertDialog.Action onClick={remove}>Delete it</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ));
  expect(find('alertdialog')).toBeNull();

  document.querySelector('button')?.click();
  expect(document.activeElement?.textContent).toBe('Keep it');
  expect(remove).not.toHaveBeenCalled();

  find('alertdialog')?.querySelectorAll('button')[1]?.click();
  expect(remove).toHaveBeenCalledOnce();
  expect(find('alertdialog')).toBeNull();
});
```

## A key

```tsx test/testing-guide.test.tsx check=no
test('the arrow key opens the list, and Enter chooses', () => {
  show(() => (
    <Select.Root defaultValue="assam">
      <Select.Trigger aria-label="Tea">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="assam">Assam</Select.Item>
        <Select.Item value="sencha">Sencha</Select.Item>
      </Select.Content>
    </Select.Root>
  ));
  const press = (key: string) =>
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  find('combobox')?.focus();
  press('ArrowDown');
  expect(find('combobox')?.getAttribute('aria-expanded')).toBe('true');

  press('ArrowDown');
  press('Enter');
  expect(find('combobox')?.textContent).toBe('Sencha');
});
```

## What needs a real browser

`happy-dom` draws nothing. These you can only test in a browser, for example with [Playwright](https://playwright.dev):

- Tab, and whether the focus stays in a window
- where a menu stands, and whether it has room
- movement: here everything closes at once
- dragging, scrolling and touch

There, find things by their role too: `page.getByRole('dialog', { name: 'Delete this order?' })`.

## Find what has no name

The mistake that is met most often is a button that says nothing. A tool finds it: [axe](https://github.com/dequelabs/axe-core) looks at the page and lists what is wrong.

```ts check=no
import axe from 'axe-core';

const { violations } = await axe.run(document.body);
expect(violations).toEqual([]);
```

It finds what is missing, not whether it is good. So use your page once with only the keyboard, and once with a screen reader: VoiceOver is on every Mac and iPhone, TalkBack on Android, and NVDA is free for Windows.
