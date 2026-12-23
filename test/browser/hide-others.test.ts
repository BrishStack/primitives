import { afterEach, expect, test } from 'vitest';
import { hideOthers } from '../../src/internal/hide-others.js';

afterEach(() => {
  document.body.textContent = '';
});

const page = () => {
  document.body.innerHTML = `
    <header id="header"></header>
    <main id="main"><section id="aside"></section><div id="dialog"><button id="b">b</button></div></main>
    <footer id="footer"></footer>
    <div id="already" aria-hidden="true"></div>
    <div id="already-inert" inert></div>
    <div id="live" aria-live="polite"></div>`;
  const get = (id: string) => document.getElementById(id) as HTMLElement;
  return { get, dialog: get('dialog') };
};

test('hides the siblings of the target and of each ancestor, and not the path to it', () => {
  const { get, dialog } = page();
  const restore = hideOthers(dialog);
  for (const id of ['header', 'footer', 'aside']) {
    expect(get(id).getAttribute('aria-hidden'), id).toBe('true');
    expect(get(id).hasAttribute('inert'), id).toBe(true);
  }
  for (const id of ['dialog', 'main', 'b']) {
    expect(get(id).getAttribute('aria-hidden'), id).toBeNull();
    expect(get(id).hasAttribute('inert'), id).toBe(false);
  }
  restore();
  for (const id of ['header', 'footer', 'aside']) {
    expect(get(id).getAttribute('aria-hidden'), id).toBeNull();
    expect(get(id).hasAttribute('inert'), id).toBe(false);
  }
});

test('what was already hidden stays as it was', () => {
  const { get, dialog } = page();
  const restore = hideOthers(dialog);
  restore();
  expect(get('already').getAttribute('aria-hidden')).toBe('true');
  expect(get('already-inert').hasAttribute('inert')).toBe(true);
});

test('overlapping calls restore only when the last one ends', () => {
  const { get, dialog } = page();
  const first = hideOthers(dialog);
  const second = hideOthers(dialog);
  first();
  expect(get('header').getAttribute('aria-hidden')).toBe('true');
  second();
  expect(get('header').getAttribute('aria-hidden')).toBeNull();
});

test('calling the restore function twice is harmless', () => {
  const { get, dialog } = page();
  const first = hideOthers(dialog);
  const second = hideOthers(dialog);
  first();
  first();
  expect(get('header').getAttribute('aria-hidden')).toBe('true');
  second();
  expect(get('header').getAttribute('aria-hidden')).toBeNull();
});

test('a live region is left alone, so a toast can still be announced', () => {
  const { get, dialog } = page();
  const restore = hideOthers(dialog);
  expect(get('live').getAttribute('aria-hidden')).toBeNull();
  expect(get('live').hasAttribute('inert')).toBe(false);
  restore();
});
