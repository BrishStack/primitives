// The entry for Angular is ready only with this, which an app has from its own build.
import '@angular/compiler';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

const root = new URL('..', import.meta.url);
const { exports } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')) as {
  exports: Record<string, { default: string }>;
};
/** `dist` is laid out as `src`. */
const source = (key: string) => new URL(exports[key]!.default.replace('./dist/', 'src/').replace(/\.js$/, '.ts'), root);
const entries = Object.keys(exports).filter((key) => key !== './package.json');

test('every exports entry has a source file that exports something', async () => {
  for (const key of entries) {
    const file = source(key);
    expect(existsSync(fileURLToPath(file)), key).toBe(true);
    const module = (await import(/* @vite-ignore */ fileURLToPath(file))) as object;
    expect(Object.keys(module).length, key).toBeGreaterThan(0);
  }
}, 60_000);

test('the root entry exports exactly the public names', async () => {
  const module = (await import('../src/libraries/brishstack/index.js')) as object;
  expect(Object.keys(module).sort()).toEqual([
    'Accordion',
    'AlertDialog',
    'AspectRatio',
    'Avatar',
    'Calendar',
    'Carousel',
    'Checkbox',
    'Collapsible',
    'ColorPicker',
    'Combobox',
    'Command',
    'ContextMenu',
    'DateField',
    'DatePicker',
    'Dialog',
    'DirectionProvider',
    'DropdownMenu',
    'Field',
    'FocusScope',
    'HoverCard',
    'Label',
    'Listbox',
    'Menubar',
    'NavigationMenu',
    'NumberInput',
    'Pagination',
    'PinInput',
    'Popover',
    'Portal',
    'Presence',
    'Progress',
    'RadioGroup',
    'ScrollArea',
    'Select',
    'Separator',
    'Slider',
    'Splitter',
    'Switch',
    'Tabs',
    'TagsInput',
    'TimeField',
    'Toast',
    'Toggle',
    'ToggleGroup',
    'Toolbar',
    'Tooltip',
    'TreeView',
    'VirtualList',
    'VisuallyHidden',
    'createAccordion',
    'createAlertDialog',
    'createAvatar',
    'createCalendar',
    'createCarousel',
    'createCheckbox',
    'createCollapsible',
    'createColorPicker',
    'createCombobox',
    'createCommand',
    'createContextMenu',
    'createDateField',
    'createDatePicker',
    'createDialog',
    'createDropdownMenu',
    'createField',
    'createHoverCard',
    'createListbox',
    'createMenubar',
    'createNavigationMenu',
    'createNumberInput',
    'createPagination',
    'createPinInput',
    'createPopover',
    'createProgress',
    'createRadioGroup',
    'createRangeCalendar',
    'createSelect',
    'createSlider',
    'createSplitter',
    'createSwitch',
    'createTabs',
    'createTagsInput',
    'createTimeField',
    'createToaster',
    'createToggle',
    'createToggleGroup',
    'createToolbar',
    'createTooltip',
    'createTreeView',
    'createVirtualizer',
    'hexToHsv',
    'hsvToHex',
    'normalizeHex',
    'parseDate',
    'toISODate',
    'today',
    'useDirection',
    'version',
  ]);
});
