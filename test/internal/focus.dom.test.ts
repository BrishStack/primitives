import { afterEach, expect, test } from 'vitest';
import { tabbables } from '../../src/internal/focus.js';

afterEach(() => {
  document.body.textContent = '';
});

const html = (markup: string): HTMLElement => {
  const root = document.body.appendChild(document.createElement('div'));
  root.innerHTML = markup;
  return root;
};
const ids = (els: HTMLElement[]) => els.map((el) => el.id);

test('finds the focusable elements in document order', () => {
  const root = html(`
    <a id="link" href="/x">a</a>
    <button id="button">b</button>
    <input id="input" />
    <select id="select"></select>
    <textarea id="textarea"></textarea>
    <div id="div" tabindex="0"></div>
    <div id="editable" contenteditable="true"></div>
    <summary id="summary">s</summary>
  `);
  expect(ids(tabbables(root))).toEqual(['link', 'button', 'input', 'select', 'textarea', 'div', 'editable', 'summary']);
});

test('skips what cannot take focus by Tab', () => {
  const root = html(`
    <button id="disabled" disabled></button>
    <input id="hidden-input" type="hidden" />
    <button id="negative" tabindex="-1"></button>
    <button id="hidden-attr" hidden></button>
    <button id="none" style="display: none"></button>
    <div id="invisible" style="visibility: hidden"><button id="inside-invisible"></button></div>
    <div inert><button id="inert"></button></div>
    <a id="no-href">x</a>
    <button id="ok"></button>
  `);
  expect(ids(tabbables(root))).toEqual(['ok']);
});

test('looks inside open shadow roots, in order', () => {
  const root = html('<button id="before"></button><div id="host"></div><button id="after"></button>');
  const shadow = (root.querySelector('#host') as HTMLElement).attachShadow({ mode: 'open' });
  shadow.innerHTML = '<button id="in-shadow"></button>';
  expect(ids(tabbables(root))).toEqual(['before', 'in-shadow', 'after']);
});

test('a positive tabindex is still included', () => {
  const root = html('<button id="a" tabindex="3"></button><button id="b"></button>');
  expect(ids(tabbables(root))).toEqual(['a', 'b']);
});
