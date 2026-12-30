import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { createToaster } from '../../src/core/index.js';

/** Makes one element, as `createElement` does. A child may be a function, for the parts that take one. */
export type H = (type: unknown, props?: object | null, ...children: unknown[]) => unknown;
/** Draws what `make` gives in `host`, and gives the function that takes it away. */
export type Draw = (host: HTMLElement, make: () => unknown) => () => void;

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const visible = (list: string) =>
  all(`${list} [role="option"]`)
    .filter((el) => el.checkVisibility())
    .map((el) => el.textContent);
const role = (name: string, at = 0) => all(`[role="${name}"]`)[at]!;
const active = () => document.activeElement as HTMLElement;
const until = (check: () => void) => vi.waitFor(check, { timeout: 3000, interval: 10 });
const press = (keys: string) => userEvent.keyboard(keys);
const click = (el: Element) => userEvent.click(el);
const sent = (name: string) => new FormData($<HTMLFormElement>('form')).getAll(name);

/** Each component once, with its state its own: drawn, used, and what the page and the form then say. */
// biome-ignore lint/suspicious/noExplicitAny: the parts of any library.
export function eachWorks(h: H, ui: Record<string, any>, draw: Draw): void {
  let host: HTMLElement;
  let stop: (() => void) | undefined;
  const heard: unknown[] = [];
  const hear = (what: unknown) => void heard.push(what);
  const said: string[] = [];
  const show = (make: () => unknown) => {
    stop = draw(host, make);
  };
  beforeEach(() => {
    heard.length = said.length = 0;
    for (const kind of ['error', 'warn'] as const)
      vi.spyOn(console, kind).mockImplementation((...all) => void said.push(all.join(' ')));
    host = document.body.appendChild(document.createElement('div'));
  });
  afterEach(() => {
    stop?.();
    stop = undefined;
    expect(document.querySelector('[data-bs-portal], [role]')).toBeNull();
    document.body.textContent = '';
    vi.restoreAllMocks();
    expect(said.join('\n').slice(0, 900)).toBe('');
  });

  test('accordion, collapsible', async () => {
    const { Accordion, Collapsible } = ui;
    const item = (value: string) =>
      h(
        Accordion.Item,
        { value },
        h(Accordion.Header, null, h(Accordion.Trigger, { 'data-id': value }, value)),
        h(Accordion.Content, null, `about ${value}`),
      );
    show(() =>
      h(
        'main',
        null,
        h(Accordion.Root, { type: 'single', defaultValue: 'a' }, item('a'), item('b')),
        h(
          Collapsible.Root,
          { onOpenChange: hear },
          h(Collapsible.Trigger, { id: 'more' }, 'More'),
          h(Collapsible.Content, null, 'rest'),
        ),
      ),
    );
    await until(() => expect($('[data-id=a]').getAttribute('aria-expanded')).toBe('true'));
    $('[data-id=a]').focus();
    await press('{ArrowDown}{Enter}');
    await until(() => expect($('[data-id=b]').getAttribute('aria-expanded')).toBe('true'));
    await until(() => expect(host.textContent).not.toContain('about a'));
    expect(host.textContent).toContain('about b');
    await click($('#more'));
    await until(() => expect(host.textContent).toContain('rest'));
    expect(heard).toEqual([true]);
  });

  test('alert dialog, popover', async () => {
    const { AlertDialog, Popover } = ui;
    show(() =>
      h(
        'main',
        null,
        h(
          AlertDialog.Root,
          null,
          h(AlertDialog.Trigger, { id: 'delete' }, 'Delete'),
          h(
            AlertDialog.Content,
            null,
            h(AlertDialog.Title, null, 'Sure?'),
            h(AlertDialog.Description, null, 'It is gone then.'),
            h(AlertDialog.Action, { id: 'yes', onClick: () => hear('gone') }, 'Yes'),
            h(AlertDialog.Cancel, { id: 'no' }, 'No'),
          ),
        ),
        h(
          Popover.Root,
          { placement: 'bottom-start', offset: 4 },
          h(Popover.Trigger, { id: 'pop' }, 'Filter'),
          h(Popover.Content, { 'aria-label': 'Filter' }, h('input', { id: 'in', 'aria-label': 'x' }), h(Popover.Arrow)),
        ),
      ),
    );
    await until(() => expect($('#delete')).toBeTruthy());
    await click($('#delete'));
    await until(() => expect(active()).toBe($('#no')));
    expect(role('alertdialog').getAttribute('aria-describedby')).toBeTruthy();
    $('#yes').focus();
    await press('{Enter}');
    await until(() => expect(role('alertdialog')).toBeUndefined());
    expect(heard).toEqual(['gone']);
    await click($('#pop'));
    await until(() => expect(active()).toBe($('#in')));
    const box = role('dialog').getBoundingClientRect();
    expect(Math.abs(box.top - $('#pop').getBoundingClientRect().bottom - 4)).toBeLessThan(1);
    expect(role('dialog').getAttribute('aria-label')).toBe('Filter');
    await press('{Escape}');
    await until(() => expect(role('dialog')).toBeUndefined());
    expect(active()).toBe($('#pop'));
  });

  test('tooltip, hover card', async () => {
    const { HoverCard, Tooltip } = ui;
    show(() =>
      h(
        'main',
        null,
        h(
          Tooltip.Provider,
          { openDelay: 0, closeDelay: 0 },
          h(Tooltip.Root, null, h(Tooltip.Trigger, { id: 'tip' }, 'Save'), h(Tooltip.Content, null, 'Save the file')),
        ),
        h(
          HoverCard.Root,
          { openDelay: 0, closeDelay: 0 },
          h(HoverCard.Trigger, { href: '#x', id: 'card' }, 'Ann'),
          h(HoverCard.Content, { id: 'cards' }, 'Ann, writer'),
        ),
      ),
    );
    await until(() => expect($('#tip')).toBeTruthy());
    // Safari's Tab leaves buttons out.
    await press('{Tab}');
    $('#tip').focus();
    await until(() => expect(role('tooltip').textContent).toBe('Save the file'));
    expect($('#tip').getAttribute('aria-describedby')).toBe(role('tooltip').id);
    await press('{Escape}');
    await until(() => expect(role('tooltip')).toBeUndefined());
    await userEvent.hover($('#card'));
    await until(() => expect($('#cards').textContent).toBe('Ann, writer'));
    await userEvent.unhover($('#card'));
    await until(() => expect($('#cards')).toBeNull());
  });

  test('checkbox, switch, radio group: the page and the form agree, also after a reset', async () => {
    const { Checkbox, RadioGroup, Switch } = ui;
    const choice = (value: string) =>
      h(RadioGroup.Item, { value, 'aria-label': value, id: value }, h(RadioGroup.Indicator, null, '•'));
    show(() =>
      h(
        'form',
        null,
        h(
          Checkbox.Root,
          { name: 'news', 'aria-label': 'News', onCheckedChange: hear },
          h(Checkbox.Indicator, null, 'x'),
        ),
        h(Switch.Root, { name: 'dark', defaultChecked: true, 'aria-label': 'Dark' }, h(Switch.Thumb)),
        h(RadioGroup.Root, { name: 'size', defaultValue: 's', 'aria-label': 'Size' }, choice('s'), choice('m')),
      ),
    );
    await until(() => expect(sent('dark')).toEqual(['on']));
    expect(sent('news')).toEqual([]);
    await click(role('checkbox'));
    await until(() => expect(sent('news')).toEqual(['on']));
    expect(role('checkbox').textContent).toBe('x');
    expect(heard).toEqual([true]);
    await click(role('switch'));
    await until(() => expect(role('switch').getAttribute('aria-checked')).toBe('false'));
    await until(() => expect(sent('dark')).toEqual([]));
    $('#s').focus();
    await press('{ArrowDown}');
    await until(() => expect(sent('size')).toEqual(['m']));
    expect($('#m').getAttribute('aria-checked')).toBe('true');
    expect(active()).toBe($('#m'));
    $<HTMLFormElement>('form').reset();
    await until(() => expect(role('switch').getAttribute('aria-checked')).toBe('true'));
    await until(() => expect([sent('news'), sent('dark'), sent('size')]).toEqual([[], ['on'], ['s']]));
  });

  test('toggle, toggle group, toolbar', async () => {
    const { Toggle, ToggleGroup, Toolbar } = ui;
    show(() =>
      h(
        'main',
        null,
        h(Toggle, { id: 'bold', onPressedChange: hear }, 'B'),
        h(
          ToggleGroup.Root,
          { type: 'multiple', 'aria-label': 'Marks', onValueChange: hear },
          h(ToggleGroup.Item, { value: 'i', id: 'i' }, 'I'),
          h(ToggleGroup.Item, { value: 'u', id: 'u' }, 'U'),
        ),
        h(
          Toolbar.Root,
          { 'aria-label': 'Tools' },
          h(Toolbar.Button, { id: 'undo' }, 'Undo'),
          h(Toolbar.Separator),
          h(Toolbar.Link, { id: 'keys', href: '#k' }, 'Keys'),
        ),
      ),
    );
    await until(() => expect($('#bold').getAttribute('aria-pressed')).toBe('false'));
    await click($('#bold'));
    await until(() => expect($('#bold').getAttribute('aria-pressed')).toBe('true'));
    $('#i').focus();
    await press(' {ArrowRight} ');
    await until(() => expect(heard).toEqual([true, ['i'], ['i', 'u']]));
    $('#undo').focus();
    await press('{ArrowRight}');
    expect(active()).toBe($('#keys'));
    await until(() => expect(all('[role="toolbar"] [tabindex="0"]')).toEqual([$('#keys')]));
  });

  test('slider, number input', async () => {
    const { NumberInput, Slider } = ui;
    show(() =>
      h(
        'form',
        null,
        h(
          Slider.Root,
          { defaultValue: [20, 80], step: 5, name: 'price', style: { display: 'block', width: '100px' } },
          h(Slider.Track, null, h(Slider.Range)),
          h(Slider.Thumb, { index: 0, 'aria-label': 'Low' }),
          h(Slider.Thumb, { index: 1, 'aria-label': 'High' }),
        ),
        h(
          NumberInput.Root,
          { defaultValue: 2, min: 0, max: 5, name: 'count', onValueChange: hear },
          h(NumberInput.Decrement, { 'aria-label': 'Less' }, '-'),
          h(NumberInput.Input, { 'aria-label': 'Count', id: 'count' }),
          h(NumberInput.Increment, { 'aria-label': 'More', id: 'up' }, '+'),
        ),
      ),
    );
    await until(() => expect(sent('price')).toEqual(['20', '80']));
    role('slider').focus();
    await press('{ArrowRight}');
    await until(() => expect(sent('price')).toEqual(['25', '80']));
    expect(role('slider').getAttribute('aria-valuenow')).toBe('25');
    expect(role('slider').style.left + role('slider').style.insetInlineStart).toContain('25%');
    await click($('#up'));
    await until(() => expect($<HTMLInputElement>('#count').value).toBe('3'));
    await userEvent.clear($('#count'));
    await userEvent.type($('#count'), '9{Tab}');
    await until(() => expect($<HTMLInputElement>('#count').value).toBe('5'));
    expect(sent('count')).toEqual(['5']);
  });

  test('field, label, pin input, tags input', async () => {
    const { Field, Label, PinInput, TagsInput } = ui;
    show(() =>
      h(
        'form',
        null,
        h(
          Field.Root,
          { invalid: true, required: true },
          h(Field.Label, null, 'Email'),
          h(Field.Control, { id: 'email' }),
          h(Field.Description, null, 'Never shared'),
          h(Field.Error, null, 'Needs an @'),
        ),
        h(Label, { for: 'tag' }, 'Tags'),
        h(
          PinInput.Root,
          { length: 3, name: 'code', 'aria-label': 'Code', onComplete: hear },
          ...[0, 1, 2].map((index) => h(PinInput.Input, { index, 'aria-label': `Digit ${index + 1}` })),
        ),
        h(
          TagsInput.Root,
          { defaultValue: ['tea'], name: 'tag', labels: { remove: (tag: string) => `Remove ${tag}` } },
          h(TagsInput.List, null, (tag: string) =>
            h(TagsInput.Item, { value: tag, key: tag }, tag, h(TagsInput.Remove, null, '×')),
          ),
          h(TagsInput.Input, { id: 'tag', 'aria-label': 'Tags' }),
        ),
      ),
    );
    await until(() => expect(sent('tag')).toEqual(['tea']));
    const email = $<HTMLInputElement>('form input');
    await until(() => expect(email.getAttribute('aria-describedby')?.split(' ').length).toBe(2));
    expect(email.getAttribute('aria-invalid')).toBe('true');
    expect(email.required).toBe(true);
    await userEvent.click($('[aria-label="Digit 1"]'));
    await press('123');
    await until(() => expect(sent('code')).toEqual(['123']));
    expect(heard).toEqual(['123']);
    await click($('#tag'));
    await press('milk{Enter}');
    await until(() => expect(sent('tag')).toEqual(['tea', 'milk']));
    expect($<HTMLInputElement>('#tag').value).toBe('');
    await click($('[aria-label="Remove tea"]'));
    await until(() => expect(sent('tag')).toEqual(['milk']));
    await click($('#tag'));
    await press('{Backspace}');
    await until(() => expect(sent('tag')).toEqual([]));
  });

  test('listbox, command, tree view', async () => {
    const { Command, Listbox, TreeView } = ui;
    show(() =>
      h(
        'form',
        null,
        h(
          Listbox.Root,
          { type: 'multiple', name: 'fruit', defaultValue: ['apple'], 'aria-label': 'Fruit' },
          h(Listbox.Item, { value: 'apple' }, 'Apple'),
          h(Listbox.Item, { value: 'pear', id: 'pear' }, 'Pear'),
        ),
        h(
          Command.Root,
          { label: 'Commands' },
          h(Command.Input, { id: 'find' }),
          h(
            Command.List,
            { 'data-id': 'found' },
            h(
              Command.Group,
              { heading: 'File' },
              h(Command.Item, { value: 'new', onSelect: hear }, 'New'),
              h(Command.Item, { value: 'open', onSelect: hear }, 'Open'),
            ),
          ),
          h(Command.Empty, null, 'No results'),
        ),
        h(
          TreeView.Root,
          { 'aria-label': 'Files' },
          h(TreeView.Item, { value: 'src', label: 'src' }, h(TreeView.Item, { value: 'index', label: 'index.ts' })),
          h(TreeView.Item, { value: 'readme', label: 'readme' }),
        ),
      ),
    );
    await until(() => expect(sent('fruit')).toEqual(['apple']));
    await click($('#pear'));
    await until(() => expect(sent('fruit')).toEqual(['apple', 'pear']));
    await click($('#find'));
    await press('op');
    await until(() => expect(visible('[data-id=found]')).toEqual(['Open']));
    await press('{Enter}');
    await until(() => expect(heard).toEqual(['open']));
    await press('zz');
    await until(() => expect(host.textContent).toContain('No results'));
    role('treeitem').focus();
    await press('{ArrowRight}');
    await until(() => expect(all('[role="treeitem"]').length).toBe(3));
    await press('{ArrowRight}');
    await until(() => expect(active().textContent).toBe('index.ts'));
    expect(active().getAttribute('aria-level')).toBe('2');
  });

  test('dropdown menu, with a menu in it', async () => {
    const { DropdownMenu: Menu } = ui;
    show(() =>
      h(
        Menu.Root,
        null,
        h(Menu.Trigger, { id: 'open' }, 'Open'),
        h(
          Menu.Content,
          null,
          h(Menu.Item, { onSelect: () => hear('copy') }, 'Copy'),
          h(Menu.CheckboxItem, { checked: true, onCheckedChange: hear }, 'Wrap'),
          h(
            Menu.RadioGroup,
            { value: 'a', onValueChange: hear },
            h(Menu.RadioItem, { value: 'a' }, 'A'),
            h(Menu.RadioItem, { value: 'b' }, 'B'),
          ),
          h(
            Menu.Sub,
            null,
            h(Menu.SubTrigger, null, 'Share'),
            h(Menu.SubContent, null, h(Menu.Item, { onSelect: () => hear('mail') }, 'Mail')),
          ),
        ),
      ),
    );
    await until(() => expect($('#open')).toBeTruthy());
    $('#open').focus();
    await press('{Enter}');
    await until(() => expect(active().textContent).toBe('Copy'));
    await press('{ArrowDown}');
    expect(active().getAttribute('aria-checked')).toBe('true');
    await press('{Enter}');
    await until(() => expect(role('menu')).toBeUndefined());
    expect(active()).toBe($('#open'));
    await press('{Enter}');
    await until(() => expect(active().textContent).toBe('Copy'));
    await press('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    await until(() => expect(heard).toEqual([false, 'b']));
    await until(() => expect(role('menu')).toBeUndefined());
    await press('{Enter}');
    await until(() => expect(active().textContent).toBe('Copy'));
    await press('s{ArrowRight}');
    await until(() => expect(active().textContent).toBe('Mail'));
    await press('{Enter}');
    await until(() => expect(role('menu')).toBeUndefined());
    expect(heard.at(-1)).toBe('mail');
  });

  test('context menu, menubar, navigation menu', async () => {
    const { ContextMenu, Menubar, NavigationMenu } = ui;
    const menu = (value: string, item: string) =>
      h(
        Menubar.Menu,
        { value },
        h(Menubar.Trigger, { id: value }, value),
        h(Menubar.Content, null, h(Menubar.Item, null, item)),
      );
    show(() =>
      h(
        'main',
        null,
        h(
          ContextMenu.Root,
          null,
          h(ContextMenu.Trigger, { id: 'area' }, 'Right-click'),
          h(ContextMenu.Content, { 'aria-label': 'Area' }, h(ContextMenu.Item, null, 'Paste')),
        ),
        h(Menubar.Root, { 'aria-label': 'Editor' }, menu('file', 'New'), menu('edit', 'Undo')),
        h(
          NavigationMenu.Root,
          { 'aria-label': 'Shop' },
          h(
            NavigationMenu.List,
            null,
            h(
              NavigationMenu.Item,
              { value: 'tea' },
              h(NavigationMenu.Trigger, { 'data-id': 'tea' }, 'Tea'),
              h(NavigationMenu.Content, { 'data-id': 'teas' }, h(NavigationMenu.Link, { href: '#b' }, 'Black')),
            ),
          ),
        ),
      ),
    );
    await until(() => expect($('#area')).toBeTruthy());
    await userEvent.click($('#area'), { button: 'right' });
    await until(() => expect(role('menu').textContent).toBe('Paste'));
    await press('{Escape}');
    await until(() => expect(role('menu')).toBeUndefined());
    $('#file').focus();
    await press('{Enter}');
    await until(() => expect(active().textContent).toBe('New'));
    await press('{ArrowRight}');
    await until(() => expect(active().textContent).toBe('Undo'));
    await press('{Escape}');
    await until(() => expect(role('menu')).toBeUndefined());
    expect(active()).toBe($('#edit'));
    await click($('[data-id=tea]'));
    await until(() => expect($('[data-id=tea]').getAttribute('aria-expanded')).toBe('true'));
    expect($('[data-id=teas]').textContent).toBe('Black');
    await press('{Escape}');
    await until(() => expect($('[data-id=tea]').getAttribute('aria-expanded')).toBe('false'));
  });

  test('calendar, for a day and for a range', async () => {
    const { Calendar } = ui;
    const inside = () => [
      h(Calendar.Previous, { 'aria-label': 'Before' }, '<'),
      h(Calendar.Heading),
      h(Calendar.Next, { 'aria-label': 'After' }, '>'),
      h(Calendar.Grid),
    ];
    const day = (date: number, month = 12) => ({ year: 2026, month, day: date });
    show(() =>
      h(
        'main',
        null,
        h(Calendar.Root, { id: 'one', locale: 'en-GB', defaultValue: day(14), onValueChange: hear }, ...inside()),
        h(
          Calendar.Range,
          { id: 'two', locale: 'en-GB', defaultValue: { start: day(14), end: day(16) }, onValueChange: hear },
          ...inside(),
        ),
      ),
    );
    await until(() => expect(all('#one [data-selected]').map((el) => el.textContent)).toEqual(['14']));
    $('#one [data-selected]').focus();
    await press('{ArrowRight}');
    await until(() => expect(active().textContent).toBe('15'));
    await press('{Enter}');
    await until(() => expect(all('#one [data-selected]').map((el) => el.textContent)).toEqual(['15']));
    expect(heard).toEqual([day(15)]);
    await press('{PageDown}');
    await until(() => expect($('#one').textContent).toContain('January 2027'));
    await until(() => expect(active().dataset.date).toBe('2027-01-15'));
    await click($('#one [aria-label="Before"]'));
    await until(() => expect($('#one').textContent).toContain('December 2026'));
    const range = () => all('#two [data-range]').map((el) => `${el.textContent} ${el.dataset.range}`);
    expect(range()).toEqual(['14 start', '15 middle', '16 end']);
    await click($('#two [data-date="2026-12-20"]:not([data-outside])'));
    await click($('#two [data-date="2026-12-21"]:not([data-outside])'));
    await until(() => expect(range()).toEqual(['20 start', '21 end']));
    expect(heard.at(-1)).toEqual({ start: day(20), end: day(21) });
  });

  test('date field, time field, date picker', async () => {
    const { DateField, DatePicker, TimeField, Calendar } = ui;
    const value = (name: string) => sent(name)[0];
    show(() =>
      h(
        'form',
        null,
        h(DateField.Root, { name: 'day', locale: 'en-GB', 'aria-label': 'Day', id: 'day' }),
        h(TimeField.Root, { name: 'at', locale: 'en-GB', 'aria-label': 'At', id: 'at' }),
        h(
          DatePicker.Root,
          { locale: 'en-GB', defaultValue: { year: 2026, month: 12, day: 14 }, onValueChange: hear },
          h(DatePicker.Field, { name: 'due', 'aria-label': 'Due', id: 'due' }),
          h(DatePicker.Trigger, { id: 'pick', 'aria-label': 'Choose' }, 'v'),
          h(DatePicker.Content, null, h(DatePicker.Calendar, null, h(Calendar.Heading), h(Calendar.Grid))),
        ),
      ),
    );
    await until(() => expect(value('due')).toBe('2026-12-14'));
    await click($('#day input'));
    await press('24122026');
    await until(() => expect(value('day')).toBe('2026-12-24'));
    await click($('#at input'));
    await press('0935');
    await until(() => expect(value('at')).toBe('09:35:00'));
    expect(
      all('#at input')
        .map((el) => (el as HTMLInputElement).value)
        .slice(0, 2),
    ).toEqual(['09', '35']);
    await click($('#pick'));
    await until(() => expect(active().textContent).toBe('14'));
    await press('{ArrowRight}{Enter}');
    await until(() => expect(role('dialog')).toBeUndefined());
    await until(() => expect(value('due')).toBe('2026-12-15'));
    expect($<HTMLInputElement>('#due input').value).toBe('15');
    expect(heard).toEqual([{ year: 2026, month: 12, day: 15 }]);
  });

  test('colour picker, splitter, carousel', async () => {
    const { Carousel, ColorPicker, Splitter } = ui;
    show(() =>
      h(
        'main',
        null,
        h(
          ColorPicker.Root,
          { defaultValue: '#336699', onValueChange: hear },
          h(ColorPicker.Area, { 'aria-label': 'Shade' }),
          h(ColorPicker.Hue, { 'aria-label': 'Hue', id: 'hue' }),
          h(ColorPicker.Swatch, { id: 'swatch' }),
          h(ColorPicker.Input, { 'aria-label': 'Hex', id: 'hex' }),
        ),
        h(
          ColorPicker.Root,
          { defaultValue: '#336699', disabled: true, onValueChange: hear, id: 'still' },
          h(ColorPicker.Hue, { 'aria-label': 'Hue', id: 'still-hue' }),
          h(ColorPicker.Input, { 'aria-label': 'Hex', id: 'still-hex' }),
        ),
        h(
          Splitter.Root,
          { defaultSize: 30, step: 5, style: { width: '300px', height: '50px' } },
          h(Splitter.Panel, null, 'List'),
          h(Splitter.Handle, { 'aria-label': 'Resize' }),
          h(Splitter.Panel, null, 'Detail'),
        ),
        h(
          Carousel.Root,
          { 'aria-label': 'Teas', style: { width: '200px' } },
          h(
            Carousel.Viewport,
            { 'aria-label': 'Slides' },
            ...['Assam', 'Uji'].map((name) => h(Carousel.Slide, null, name)),
          ),
          h(Carousel.Previous, { 'aria-label': 'Back', id: 'back' }, '<'),
          h(Carousel.Dots, { id: 'dots' }),
          h(Carousel.Next, { 'aria-label': 'On', id: 'on' }, '>'),
        ),
      ),
    );
    await until(() => expect($<HTMLInputElement>('#hex').value.toLowerCase()).toBe('#336699'));
    expect($('#still').hasAttribute('data-disabled')).toBe(true);
    expect($('#still-hue').getAttribute('aria-disabled')).toBe('true');
    expect($('#still-hue').tabIndex).toBe(-1);
    expect($<HTMLInputElement>('#still-hex').disabled).toBe(true);
    await userEvent.clear($('#hex'));
    await userEvent.type($('#hex'), '#ff0000{Enter}');
    await until(() => expect(getComputedStyle($('#swatch')).backgroundColor).toBe('rgb(255, 0, 0)'));
    expect(String(heard.at(-1)).toLowerCase()).toBe('#ff0000');
    role('separator').focus();
    await press('{ArrowRight}');
    await until(() => expect(role('separator').getAttribute('aria-valuenow')).toBe('35'));
    await until(() => expect(all('#dots > *').length).toBe(2));
    expect($('#back').hasAttribute('data-disabled')).toBe(true);
    await click($('#on'));
    await until(() => expect(all('#dots > *').map((el) => el.dataset.state)).toEqual(['inactive', 'active']));
    await until(() => expect($('#on').hasAttribute('data-disabled')).toBe(true));
  });

  test('toast, avatar, progress, pagination', async () => {
    const { Avatar, Pagination, Progress, Toast } = ui;
    const toaster = createToaster({ duration: 60_000 });
    show(() =>
      h(
        'main',
        null,
        h(
          Avatar.Root,
          null,
          h(Avatar.Image, { src: 'data:image/png;base64,no', alt: 'Ann' }),
          h(Avatar.Fallback, { id: 'ann' }, 'AN'),
        ),
        h(Progress.Root, { value: 40, 'aria-label': 'Copy' }, h(Progress.Indicator, { id: 'bar' })),
        h(
          Pagination.Root,
          { count: 9, 'aria-label': 'Pages', onPageChange: hear, id: 'pages' },
          h(Pagination.Previous, null, 'Back'),
          h(Pagination.Items, null, (page: number) => h(Pagination.Item, { page, key: page }, String(page))),
          h(Pagination.Next, { id: 'next' }, 'On'),
        ),
        h(Toast.Viewport, { toaster, label: 'News' }, (toast: { title?: string }) =>
          h(Toast.Root, { toast }, h(Toast.Title, null, toast.title), h(Toast.Close, { 'aria-label': 'Hide' }, 'x')),
        ),
      ),
    );
    await until(() => expect($('#ann').textContent).toBe('AN'));
    expect(role('progressbar').getAttribute('aria-valuenow')).toBe('40');
    await click($('#next'));
    await until(() => expect($('#pages [aria-current="page"]').textContent).toBe('2'));
    expect(heard).toEqual([2]);
    expect($('#pages').textContent).toContain('…');
    await new Promise((resolve) => setTimeout(resolve, 20));
    toaster.add({ title: 'Saved' });
    await until(() => expect($('[aria-label="News"]').textContent).toContain('Saved'));
    toaster.add({ title: 'Sent' });
    await until(() => expect(all('[aria-label="Hide"]').length).toBe(2));
    await click($('[aria-label="Hide"]'));
    await until(() => expect(all('[aria-label="Hide"]').length).toBe(1));
  });

  test('virtual list, scroll area, and the small ones', async () => {
    const { AspectRatio, FocusScope, ScrollArea, Separator, VirtualList, VisuallyHidden } = ui;
    show(() =>
      h(
        'main',
        null,
        h(
          VirtualList,
          { count: 10_000, itemSize: 20, height: 100, 'aria-label': 'Rows', id: 'rows' },
          (index: number) => `Row ${index + 1}`,
        ),
        h(ScrollArea, { 'aria-label': 'Text', id: 'area' }, 'long'),
        h(Separator, { orientation: 'vertical' }),
        h(VisuallyHidden, { id: 'unseen' }, 'for readers'),
        h('div', { style: { width: '160px' } }, h(AspectRatio, { ratio: 2, id: 'ratio' }, 'x')),
        h(FocusScope, null, h('input', { id: 'inside', 'aria-label': 'x' })),
      ),
    );
    await until(() => expect($('#rows').textContent).toContain('Row 1'));
    expect($('#rows').querySelectorAll('*').length).toBeLessThan(60);
    await until(() => expect(active()).toBe($('#inside')));
    ($('#rows').scrollHeight > 1000 ? $('#rows') : ($('#rows').firstElementChild as HTMLElement)).scrollTop = 100_000;
    await until(() => expect($('#rows').textContent).toContain('Row 5001'));
    expect($('#area').tabIndex).toBe(0);
    expect(role('separator').getAttribute('aria-orientation')).toBe('vertical');
    expect($('#unseen').getBoundingClientRect().width).toBeLessThan(2);
    expect($('#ratio').getBoundingClientRect().height).toBe(80);
  });
}
