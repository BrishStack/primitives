import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

const root = new URL('..', import.meta.url);
const { exports } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')) as {
  exports: Record<string, unknown>;
};
const source = (key: string) => {
  const path = key === '.' ? 'index' : `${key.slice(2)}/index`;
  return new URL(`src/${path}.ts`, root);
};
const entries = Object.keys(exports).filter((key) => key !== './package.json');

test('every exports entry has a source file that exports something', async () => {
  for (const key of entries) {
    const file = source(key);
    expect(existsSync(fileURLToPath(file)), key).toBe(true);
    const module = (await import(/* @vite-ignore */ fileURLToPath(file))) as object;
    expect(Object.keys(module).length, key).toBeGreaterThan(0);
  }
});

test('the root entry exports exactly the public names', async () => {
  const module = (await import('../src/index.js')) as object;
  expect(Object.keys(module).sort()).toEqual([
    'Accordion',
    'AlertDialog',
    'Checkbox',
    'Collapsible',
    'Combobox',
    'ContextMenu',
    'Dialog',
    'DropdownMenu',
    'Field',
    'FocusScope',
    'Label',
    'Listbox',
    'Menubar',
    'NumberInput',
    'PinInput',
    'Popover',
    'Portal',
    'Presence',
    'Progress',
    'RadioGroup',
    'Select',
    'Separator',
    'Slider',
    'Switch',
    'Tabs',
    'TagsInput',
    'Toggle',
    'ToggleGroup',
    'Tooltip',
    'VisuallyHidden',
    'createAccordion',
    'createAlertDialog',
    'createCheckbox',
    'createCollapsible',
    'createDialog',
    'createNumberInput',
    'createPopover',
    'createProgress',
    'createRadioGroup',
    'createSlider',
    'createSwitch',
    'createTabs',
    'createToggle',
    'createToggleGroup',
    'createTooltip',
    'version',
  ]);
});
