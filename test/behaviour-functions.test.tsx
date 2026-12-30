import { createRoot, signal } from '@brishstack/signals';
import { expect, test, vi } from 'vitest';
import { createAvatar } from '../src/libraries/brishstack/avatar/index.js';
import { createCombobox } from '../src/libraries/brishstack/combobox/index.js';
import { createContextMenu } from '../src/libraries/brishstack/context-menu/index.js';
import { createDropdownMenu } from '../src/libraries/brishstack/dropdown-menu/index.js';
import { createField } from '../src/libraries/brishstack/field/index.js';
import { createHoverCard } from '../src/libraries/brishstack/hover-card/index.js';
import { createListbox } from '../src/libraries/brishstack/listbox/index.js';
import { createMenubar } from '../src/libraries/brishstack/menubar/index.js';
import { createPinInput } from '../src/libraries/brishstack/pin-input/index.js';
import { createSelect } from '../src/libraries/brishstack/select/index.js';
import { createTagsInput } from '../src/libraries/brishstack/tags-input/index.js';

const run = (body: () => void) =>
  createRoot((dispose) => {
    body();
    dispose();
  });

test('avatar and field state', () => {
  run(() => {
    const avatar = createAvatar();
    expect(avatar.status()).toBe('loading');
    avatar.setStatus('loaded');
    expect(avatar.status()).toBe('loaded');
    const field = createField({ invalid: () => true });
    expect([field.invalid(), field.required(), field.describedBy()]).toEqual([true, false, undefined]);
    const out = field.register('error');
    expect(field.describedBy()).toBe(field.ids.error);
    out();
    expect(field.describedBy()).toBeUndefined();
    expect([field.getLabelProps().for, field.getControlProps().id]).toEqual([field.ids.control, field.ids.control]);
    const [id, setId] = signal<string | undefined>('phone');
    const own = createField({ controlId: id });
    expect([own.getLabelProps().for, own.getControlProps().id]).toEqual(['phone', 'phone']);
    setId(undefined);
    expect([own.getLabelProps().for, own.getControlProps().id]).toEqual([own.ids.control, own.ids.control]);
  });
});

test('pin and tags state', () => {
  run(() => {
    const onComplete = vi.fn();
    const pin = createPinInput({ length: () => 3, onComplete });
    pin.write(0, '1a23');
    expect(pin.value()).toBe('123');
    expect(onComplete).toHaveBeenCalledWith('123');
    pin.clear(1);
    expect([pin.slot(0), pin.slot(1), pin.slot(2)]).toEqual(['1', '', '3']);
    const tags = createTagsInput({ max: () => 2 });
    tags.add([' a ', 'a', 'b', 'c']);
    tags.remove('a');
    expect(tags.values()).toEqual(['b']);
  });
});

test('listbox, select and combobox state', () => {
  run(() => {
    const listbox = createListbox({ multiple: () => true });
    listbox.choose('a');
    listbox.choose('b');
    listbox.choose('a');
    expect(listbox.values()).toEqual(['b']);
    const select = createSelect();
    select.setOpen(true);
    select.setLabel('x', 'Ex');
    select.choose('x');
    expect([select.value(), select.label(), select.open()]).toEqual(['x', 'Ex', false]);
    const combobox = createCombobox();
    combobox.type('ap');
    expect([combobox.text(), combobox.open()]).toEqual(['ap', true]);
    combobox.choose('apple', 'Apple');
    expect([combobox.value(), combobox.text(), combobox.open()]).toEqual(['apple', 'Apple', false]);
  });
});

test('menu and hover card state', () => {
  run(() => {
    const dropdown = createDropdownMenu();
    dropdown.menu.setOpen(true, 'last');
    expect([dropdown.menu.open(), dropdown.menu.focusOnOpen()]).toEqual([true, 'last']);
    const context = createContextMenu();
    context.openAt(10, 20);
    expect(context.menu.open()).toBe(true);
    expect(context.menu.anchor()?.getBoundingClientRect()).toMatchObject({ x: 10, y: 20 });
    const bar = createMenubar();
    const file = bar.createMenu('file');
    file.setOpen(true);
    expect(bar.open()).toBe('file');
    file.setOpen(false);
    expect(bar.open()).toBeUndefined();
    const card = createHoverCard({ defaultOpen: true });
    expect(card.open()).toBe(true);
  });
});
