import axe from 'axe-core';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

export interface Asked {
  /** Each open state the owned dialog asked for. */
  open: boolean[];
  /** The owner says no. */
  refuse: boolean;
}
/** Draws the demo in `host`, and gives the function that takes it away. */
export type Start = (host: HTMLElement, asked: Asked) => () => void;

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const dialog = (name = 'dialog') => $(`[data-testid="${name}"]`);
const active = () => document.activeElement as HTMLElement;
const until = (check: () => void) => vi.waitFor(check, { timeout: 3000, interval: 10 });
const press = (keys: string) => userEvent.keyboard(keys);
const list = (input: string) => document.getElementById($(input).getAttribute('aria-controls')!)!;

/** What the components must do in every library. `start` draws the same demo with the parts of one. */
export function behaves(start: Start): void {
  let host: HTMLElement;
  let stop: () => void;
  let asked: Asked;
  const said: string[] = [];
  beforeEach(async () => {
    said.length = 0;
    for (const kind of ['error', 'warn'] as const)
      vi.spyOn(console, kind).mockImplementation((...all) => void said.push(all.join(' ')));
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = '@keyframes out { to { opacity: 0 } } .fade[data-state="closed"] { animation: out 300ms }';
    host = document.body.appendChild(document.createElement('div'));
    asked = { open: [], refuse: false };
    stop = start(host, asked);
    await until(() => expect($('#size').textContent).toBe('Medium'));
  });
  afterEach(() => {
    stop();
    expect(document.querySelector('[data-bs-portal]')).toBeNull();
    document.body.textContent = '';
    document.head.querySelector('style:last-of-type')?.remove();
    vi.restoreAllMocks();
    expect(said).toEqual([]);
  });

  test('dialog: focus goes in, stays in, and comes back', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    expect($('#open').getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(dialog().getAttribute('aria-labelledby')!)?.textContent).toBe('Hello');
    expect(document.getElementById(dialog().getAttribute('aria-describedby')!)?.textContent).toBe('About it');
    await press('{Shift>}{Tab}{/Shift}');
    expect(active()).toBe($('#gone'));
    await press('{Tab}');
    expect(active()).toBe($('#first'));
    await userEvent.click($('#close'));
    await until(() => expect(dialog()).toBeNull());
    expect(active()).toBe($('#open'));
  });

  test('dialog: Escape closes it, after its exit animation', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    await press('{Escape}');
    await until(() => expect(dialog().dataset.state).toBe('closed'));
    expect(dialog().getAnimations().length).toBe(1);
    await until(() => expect(dialog()).toBeNull());
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
  });

  test('dialog: a press outside closes it', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    document.body.click();
    await until(() => expect(dialog()).toBeNull());
  });

  test('dialog: the owner decides', async () => {
    asked.refuse = true;
    await userEvent.click($('#owned-open'));
    await until(() => expect(asked.open).toEqual([true]));
    expect(dialog('owned')).toBeNull();
    asked.refuse = false;
    await userEvent.click($('#owned-open'));
    await until(() => expect(dialog('owned')).not.toBeNull());
    await press('{Escape}');
    await until(() => expect(dialog('owned')).toBeNull());
    expect(asked.open).toEqual([true, true, false]);
  });

  test('a handler of yours can stop ours', async () => {
    await userEvent.click($('#stopped'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(dialog('never')).toBeNull();
  });

  test('dialog: taken away while open, it leaves nothing behind', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    await userEvent.click($('#gone'));
    await until(() => expect(dialog()).toBeNull());
    expect(document.querySelector('[inert], [aria-hidden="true"]:not(input)')).toBeNull();
    expect(getComputedStyle(document.documentElement).overflow + getComputedStyle(document.body).overflow).toBe(
      'visiblevisible',
    );
  });

  test('dialog: Escape closes a list in it first', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    await userEvent.click($('#inner'));
    await until(() => expect(list('#inner').hidden).toBe(false));
    await press('{Escape}');
    await until(() => expect(list('#inner').hidden).toBe(true));
    expect(dialog().dataset.state).toBe('open');
  });

  test('dialog: right to left, from its trigger', async () => {
    await userEvent.click($('#rtl'));
    await until(() => expect(dialog('rtl').getAttribute('dir')).toBe('rtl'));
  });

  test('tabs: one tab stop, arrows, and a tab that is turned off later', async () => {
    const tabs = [...document.querySelectorAll<HTMLElement>('[role="tab"]')];
    tabs[0]!.focus();
    await press('{ArrowRight}');
    await until(() => expect($('[role="tabpanel"]').textContent).toBe('Panel B'));
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1]);
    expect(active()).toBe(tabs[1]);
    tabs[0]!.focus();
    await userEvent.click($('#count'));
    await until(() => expect((tabs[1] as HTMLButtonElement).disabled).toBe(true));
    tabs[0]!.focus();
    await press('{ArrowRight}');
    await until(() => expect($('[role="tabpanel"]').textContent).toBe('Panel C'));
    expect($('.tabs').dataset.orientation).toBe('horizontal');
  });

  test('select: the keyboard opens it under its trigger and chooses, and the form has the value', async () => {
    const chosen = () => new FormData($<HTMLFormElement>('#form')).get('size');
    expect(chosen()).toBe('m');
    $('#size').focus();
    await press('{Enter}');
    await until(() => expect(active().textContent).toBe('Medium'));
    const box = list('#size').getBoundingClientRect();
    expect(Math.abs(box.top - $('#size').getBoundingClientRect().bottom)).toBeLessThan(2);
    await press('{ArrowDown}{ArrowDown}');
    expect(active().textContent).toBe('Large');
    await press('{Enter}');
    await until(() => expect($('#size').textContent).toBe('Large'));
    await until(() => expect(chosen()).toBe('l'));
    expect($('#chosen').textContent).toBe('l');
    expect(active()).toBe($('#size'));
    expect(list('#size').hidden).toBe(true);
    await press('s');
    await until(() => expect($('#size').textContent).toBe('Small'));
  });

  test('select: the pointer opens and chooses, Escape and a press outside close', async () => {
    await userEvent.click($('#size'));
    await until(() => expect(active().textContent).toBe('Medium'));
    await press('{Escape}');
    await until(() => expect(list('#size').hidden).toBe(true));
    expect(active()).toBe($('#size'));
    await userEvent.click($('#size'));
    await until(() => expect(list('#size').hidden).toBe(false));
    await userEvent.click(list('#size').querySelector<HTMLElement>('[role="option"]')!);
    await until(() => expect($('#size').textContent).toBe('Small'));
    await userEvent.click($('#size'));
    await until(() => expect(list('#size').hidden).toBe(false));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    document.body.click();
    await until(() => expect(list('#size').hidden).toBe(true));
  });

  test('combobox: typing filters, the arrows highlight, Enter chooses, Escape closes and then clears', async () => {
    const input = $<HTMLInputElement>('#country');
    await userEvent.click(input);
    await press('g');
    await until(() => expect(list('#country').textContent).toBe('Germany'));
    await press('{ArrowDown}');
    await until(() => expect(input.getAttribute('aria-activedescendant')).toBeTruthy());
    expect(document.getElementById(input.getAttribute('aria-activedescendant')!)?.textContent).toBe('Germany');
    await press('{Enter}');
    await until(() => expect(input.value).toBe('Germany'));
    expect(list('#country').hidden).toBe(true);
    expect(active()).toBe(input);
    await press('{ArrowDown}');
    await until(() => expect(list('#country').hidden).toBe(false));
    await press('{Escape}');
    await until(() => expect(list('#country').hidden).toBe(true));
    expect(input.value).toBe('Germany');
    await press('{Escape}');
    await until(() => expect(input.value).toBe(''));
  });

  test('combobox: text that you own can be edited in the middle, and refused', async () => {
    const input = $<HTMLInputElement>('#text');
    input.focus();
    input.setSelectionRange(2, 2);
    await press('xy');
    await until(() => expect(input.value).toBe('abxycd'));
    expect(input.selectionStart).toBe(4);
    await press('!');
    await until(() => expect(input.value).toBe('abxycd'));
  });

  test('every id is used once, and axe finds nothing', async () => {
    await userEvent.click($('#open'));
    await until(() => expect(active()).toBe($('#first')));
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
    const { violations } = await axe.run(dialog());
    expect(violations.map((each) => each.id)).toEqual([]);
  });
}
