import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { ContextMenu } from '../../src/libraries/brishstack/context-menu/index.js';
import { DropdownMenu } from '../../src/libraries/brishstack/dropdown-menu/index.js';
import { Menubar } from '../../src/libraries/brishstack/menubar/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(async () => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
  await page.viewport(414, 896);
});
const Demo = () => (
  <main>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger id="open">Actions</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item>Copy</DropdownMenu.Item>
        <DropdownMenu.Item>Paste</DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.Item>Email</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
    <ContextMenu.Root>
      <ContextMenu.Trigger id="area" style="width: 200px; height: 80px; margin-top: 200px">
        right click me
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="Area">
        <ContextMenu.Item>Reload</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
    <Menubar.Root aria-label="App">
      <Menubar.Menu value="file">
        <Menubar.Trigger>File</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>New</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
      <Menubar.Menu value="edit">
        <Menubar.Trigger>Edit</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>Undo</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar.Root>
    <button type="button" id="after">
      after
    </button>
  </main>
);
const mount = () => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent =
    'body { margin: 0; min-height: 100vh } [role="menu"] { width: 140px; background: #fff; border: 1px solid }';
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(() => <Demo />, host);
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const menus = () => document.querySelectorAll('[role="menu"]').length;
const focused = () => document.activeElement?.textContent;
const item = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent === text)!;

test('dropdown: keyboard open, submenu in and out, Escape back to the trigger', async () => {
  mount();
  $('#open').focus();
  await userEvent.keyboard('{Enter}');
  expect(focused()).toBe('Copy');
  await userEvent.keyboard('{End}{ArrowRight}');
  expect([menus(), focused()]).toEqual([2, 'Email']);
  await userEvent.keyboard('{ArrowLeft}');
  expect([menus(), focused()]).toEqual([1, 'Share']);
  await userEvent.keyboard('{Escape}');
  expect(menus()).toBe(0);
  expect(document.activeElement).toBe($('#open'));
});

test('dropdown: it sits under its trigger, hover opens a submenu beside it, outside press closes all', async () => {
  mount();
  await userEvent.click($('#open'));
  await new Promise((r) => requestAnimationFrame(() => r(undefined)));
  const menu = $('[role="menu"]').getBoundingClientRect();
  expect(Math.round(menu.top)).toBeGreaterThanOrEqual(Math.round($('#open').getBoundingClientRect().bottom));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  const sub = [...document.querySelectorAll('[role="menu"]')][1]!.getBoundingClientRect();
  expect(Math.round(sub.left)).toBeGreaterThanOrEqual(Math.round(menu.right) - 1);
  await userEvent.click($('#after'));
  expect(menus()).toBe(0);
});

test('dropdown: pressing a parent item while a submenu is open does not close everything', async () => {
  mount();
  await userEvent.click($('#open'));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  await userEvent.hover(item('Copy'));
  await vi.waitFor(() => expect(menus()).toBe(1));
});

test('context menu: a real right-click opens it at the pointer', async () => {
  mount();
  await userEvent.click($('#area'), { button: 'right' });
  expect(menus()).toBe(1);
  expect(focused()).toBe('Reload');
  await userEvent.keyboard('{Escape}');
  expect(menus()).toBe(0);
});

test('menubar: arrows walk the bar and switch open menus', async () => {
  mount();
  item('File').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(focused()).toBe('Edit');
  await userEvent.keyboard('{ArrowDown}');
  expect(focused()).toBe('Undo');
  await userEvent.keyboard('{ArrowRight}');
  expect([focused(), menus()]).toEqual(['New', 1]);
  await userEvent.keyboard('{Escape}');
  expect(focused()).toBe('File');
});

test('axe: closed, a menu with a submenu, and the menubar open', async () => {
  mount();
  const check = async () => {
    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  };
  await check();
  await userEvent.click($('#open'));
  await userEvent.keyboard('{End}{ArrowRight}');
  await check();
  await userEvent.keyboard('{Escape}{Escape}');
  item('File').focus();
  await userEvent.keyboard('{ArrowDown}');
  await check();
});

test('right-to-left: the left arrow opens a submenu and the right arrow closes it', async () => {
  mount();
  document.documentElement.setAttribute('dir', 'rtl');
  $('#open').focus();
  await userEvent.keyboard('{Enter}{End}{ArrowLeft}');
  expect([menus(), focused()]).toEqual([2, 'Email']);
  await userEvent.keyboard('{ArrowRight}');
  expect([menus(), focused()]).toEqual([1, 'Share']);
  document.documentElement.removeAttribute('dir');
});

test('offset leaves a gap between the button and its menu, in a menubar too', async () => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <>
        <DropdownMenu.Root offset={6}>
          <DropdownMenu.Trigger id="gap">Order</DropdownMenu.Trigger>
          <DropdownMenu.Content>
            <DropdownMenu.Item>Copy</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
        <Menubar.Root aria-label="App">
          <Menubar.Menu value="file" offset={4}>
            <Menubar.Trigger id="file">File</Menubar.Trigger>
            <Menubar.Content>
              <Menubar.Item>New</Menubar.Item>
            </Menubar.Content>
          </Menubar.Menu>
        </Menubar.Root>
      </>
    ),
    host,
  );
  for (const [id, gap] of [
    ['gap', 6],
    ['file', 4],
  ] as const) {
    const trigger = document.getElementById(id) as HTMLElement;
    await userEvent.click(trigger);
    const menu = document.querySelector('[role=menu]') as HTMLElement;
    expect(menu.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
    await userEvent.keyboard('{Escape}');
  }
});

// The parts of the three menus are the same ones.
const Items = () => (
  <>
    <DropdownMenu.Item>Copy</DropdownMenu.Item>
    <DropdownMenu.Sub>
      <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
      <DropdownMenu.SubContent>
        <DropdownMenu.Item>Email to somebody else</DropdownMenu.Item>
        <DropdownMenu.Item>Link</DropdownMenu.Item>
      </DropdownMenu.SubContent>
    </DropdownMenu.Sub>
    <DropdownMenu.Item>Paste</DropdownMenu.Item>
  </>
);
const kinds: [string, () => unknown, 'left' | 'right'][] = [
  [
    'dropdown menu',
    () => (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger id="open">Actions</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <Items />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    ),
    'left',
  ],
  [
    'context menu',
    () => (
      <ContextMenu.Root>
        <ContextMenu.Trigger id="open" style="height: 80px">
          area
        </ContextMenu.Trigger>
        <ContextMenu.Content aria-label="Area">
          <Items />
        </ContextMenu.Content>
      </ContextMenu.Root>
    ),
    'right',
  ],
  [
    'menubar',
    () => (
      <Menubar.Root aria-label="App">
        <Menubar.Menu value="file">
          <Menubar.Trigger id="open">File</Menubar.Trigger>
          <Menubar.Content>
            <Items />
          </Menubar.Content>
        </Menubar.Menu>
      </Menubar.Root>
    ),
    'left',
  ],
];
test.each(
  kinds.flatMap(([name, view, button]) => (['ltr', 'rtl'] as const).map((dir) => ({ name, view, button, dir }))),
)(
  'on a phone a submenu of a $name stays in the window, and its keys and pointer work, $dir',
  async ({ view, button, dir }) => {
    await page.viewport(360, 640);
    const css = document.head.appendChild(document.createElement('style'));
    css.setAttribute('data-test', '');
    css.textContent =
      'body { margin: 0 16px } [role="menu"] { box-sizing: border-box; min-width: 200px; background: #fff }';
    host = document.body.appendChild(document.createElement('div'));
    host.dir = dir;
    dispose = render(view as never, host);
    await userEvent.click($('#open'), { button });
    // A real click: the submenu opens as the mouse arrives, and must not be what is pressed.
    await userEvent.click(item('Share'));
    await vi.waitFor(() => expect(menus()).toBe(2));
    await new Promise((r) => setTimeout(r, 100));
    expect(menus()).toBe(2);
    const sub = [...document.querySelectorAll('[role="menu"]')][1]!.getBoundingClientRect();
    expect(sub.left).toBeGreaterThanOrEqual(0);
    expect(sub.right).toBeLessThanOrEqual(360);
    expect(sub.bottom).toBeLessThanOrEqual(640);
    expect(sub.width).toBeGreaterThanOrEqual(200);
    await userEvent.hover(item('Link'));
    expect([menus(), focused()]).toEqual([2, 'Link']);

    // Out and in again by keyboard.
    const [into, out] = dir === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    item('Copy').focus();
    await vi.waitFor(() => expect(menus()).toBe(1));
    await userEvent.keyboard(`{ArrowDown}{${into}}`);
    expect(focused()).toBe('Email to somebody else');
    await userEvent.keyboard(`{ArrowDown}{${out}}`);
    expect([menus(), focused()]).toEqual([1, 'Share']);
  },
);

test('the pointer can cross a sibling on its way to a submenu that is under its trigger', async () => {
  await page.viewport(360, 640);
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent = '[role="menu"] { width: 200px }';
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger id="open" style="margin-left: 90px">
          Actions
        </DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent style="width: 120px">
              <DropdownMenu.Item>Email</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Item>Paste</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    ),
    host,
  );
  await userEvent.click($('#open'));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  await new Promise((r) => setTimeout(r, 100));
  const from = item('Share').getBoundingClientRect();
  const sub = [...document.querySelectorAll('[role="menu"]')][1]!.getBoundingClientRect();
  expect(sub.top).toBeGreaterThanOrEqual(from.bottom);
  const move = (el: Element, type: string, x: number, y: number) =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse', clientX: x, clientY: y }));
  const x = from.right - 5;
  move(item('Share'), 'pointermove', x, from.bottom - 1);
  move(item('Share'), 'pointerleave', x, from.bottom + 1);
  move(item('Paste'), 'pointermove', (x + sub.right) / 2, from.bottom + 4);
  expect(menus()).toBe(2);
  // And straight on, to the sibling itself.
  move(item('Paste'), 'pointermove', x, from.bottom + 12);
  await vi.waitFor(() => expect(menus()).toBe(1));
  expect(focused()).toBe('Paste');
});

test.each(
  kinds.flatMap(([name, view, button]) => ['{ArrowRight}', '{Enter}', ' '].map((key) => ({ name, view, button, key }))),
)('a submenu of a $name that the mouse opened is entered with "$key"', async ({ view, button, key }) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
  await userEvent.click($('#open'), { button });
  await userEvent.hover(item('Copy'));
  await userEvent.hover(item('Share'));
  await vi.waitFor(() => expect(menus()).toBe(2));
  // The mouse went on moving over the row.
  item('Share').focus();
  await userEvent.keyboard(key);
  expect([menus(), focused()]).toEqual([2, 'Email to somebody else']);
  // Or it stopped as the submenu opened, which has the focus itself then.
  (document.querySelectorAll('[role="menu"]')[1] as HTMLElement).focus();
  await userEvent.keyboard(key);
  expect([menus(), focused()]).toEqual([2, 'Email to somebody else']);
  await userEvent.keyboard('{ArrowLeft}');
  expect([menus(), focused()]).toEqual([1, 'Share']);
});

test.each(kinds.map(([name, view, button]) => ({ name, view, button })))(
  'right-to-left: a submenu of a $name opens on the left, or else on the right',
  async ({ view, button }) => {
    await page.viewport(1200, 640);
    const css = document.head.appendChild(document.createElement('style'));
    css.setAttribute('data-test', '');
    css.textContent = 'body { margin: 0 } [role="menu"] { box-sizing: border-box; width: 200px }';
    host = document.body.appendChild(document.createElement('div'));
    host.dir = 'rtl';
    dispose = render(view as never, host);
    for (const side of ['left', 'right'] as const) {
      // Room on both sides, then a menu against the left edge.
      host.style.width = side === 'left' ? '900px' : '200px';
      await userEvent.click($('#open'), { button });
      await userEvent.keyboard('{Home}{ArrowDown}{ArrowLeft}');
      await vi.waitFor(() => expect(menus()).toBe(2));
      await new Promise((r) => setTimeout(r, 100));
      const row = item('Share').getBoundingClientRect();
      const sub = document.querySelectorAll('[role="menu"]')[1] as HTMLElement;
      expect(sub.dataset.placement).toBe(`${side}-start`);
      const box = sub.getBoundingClientRect();
      if (side === 'left') expect(box.right).toBeCloseTo(row.left, 0);
      else expect(box.left).toBeCloseTo(row.right, 0);
      await userEvent.keyboard('{Escape}{Escape}');
      await vi.waitFor(() => expect(menus()).toBe(0));
    }
  },
);

test('a click chooses nothing from a submenu that came up under a mouse at rest', async () => {
  await page.viewport(320, 256);
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent =
    'body { margin: 0 } [role="menu"] { width: 200px } [role="menuitem"] { display: block; height: 36px }';
  const chosen = vi.fn();
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger id="open" style="display: block; height: 30px">
          Order
        </DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Copy</DropdownMenu.Item>
          <DropdownMenu.Item>Paste</DropdownMenu.Item>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              {['1', '2', '3', '4', '5'].map((name) => (
                <DropdownMenu.Item
                  as="a"
                  {...{ href: `#${name}` }}
                  onClick={() => chosen(`click ${name}`)}
                  onSelect={() => chosen(name)}
                >
                  {name}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    ),
    host,
  );
  const at = (el: Element, type: string, x: number, y: number, pointerType = 'mouse') =>
    el.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType, detail: 1 }),
    );
  const open = async () => {
    await userEvent.click($('#open'));
    const row = item('Share').getBoundingClientRect();
    const [x, y] = [row.left + 160, row.top + 18];
    at(item('Share'), 'pointermove', x - 3, y);
    at(item('Share'), 'pointermove', x, y);
    await vi.waitFor(() => expect(menus()).toBe(2));
    await new Promise((r) => setTimeout(r, 100));
    const under = document.elementFromPoint(x, y) as HTMLElement;
    expect(under.textContent).toMatch(/^[1-5]$/);
    return { x, y, under, name: under.textContent };
  };

  const press = ({ x, y, under }: { x: number; y: number; under: HTMLElement }, pointerType?: string) => {
    at(under, 'pointerdown', x, y, pointerType);
    return at(under, 'click', x, y, pointerType);
  };

  let now = await open();
  // The last of the way to the row, over the submenu already.
  at(now.under, 'pointermove', now.x + 4, now.y);
  // A link would be followed otherwise.
  expect(press(now)).toBe(false);
  expect([chosen.mock.calls.length, menus()]).toEqual([0, 2]);
  // Once it has moved, it is a choice, also in the same place.
  at(now.under, 'pointermove', now.x + 12, now.y);
  at(now.under, 'pointermove', now.x, now.y);
  press(now);
  expect(chosen.mock.calls.flat()).toEqual([`click ${now.name}`, now.name]);
  expect(menus()).toBe(0);

  // Without the mouse nothing changes: a key or `click()`, and a finger or pen in that very place.
  for (const choose of [() => now.under.click(), () => press(now, 'touch'), () => press(now, 'pen')]) {
    chosen.mockClear();
    now = await open();
    choose();
    expect(chosen).toHaveBeenCalledTimes(2);
    expect(menus()).toBe(0);
  }

  // Beside its row it came up under no mouse: the first item counts from the first pixel.
  await page.viewport(800, 600);
  chosen.mockClear();
  await userEvent.click($('#open'));
  const row = item('Share').getBoundingClientRect();
  at(item('Share'), 'pointermove', row.right - 2, row.top + 18);
  await vi.waitFor(() => expect(item('1').getBoundingClientRect().left).toBeGreaterThanOrEqual(row.right - 1));
  at(item('1'), 'pointermove', row.right + 3, row.top + 18);
  press({ x: row.right + 3, y: row.top + 18, under: item('1') });
  expect(chosen).toHaveBeenCalledTimes(2);
  history.replaceState(null, '', location.pathname + location.search);
});
