import { createCollapsible } from '@brishstack/primitives/core';
import { createRoot, effect } from '@brishstack/signals';

/** Puts what a part needs on an element, and keeps it right. */
function put(element: HTMLElement, props: object) {
  for (const [name, value] of Object.entries(props))
    if (name.startsWith('on')) element.addEventListener(name.slice(2).toLowerCase(), value);
  // Runs again when something changes that it read.
  effect(() => {
    for (const [name, value] of Object.entries(props)) {
      if (name.startsWith('on') || name === 'ref') continue;
      if (value === undefined || value === false) element.removeAttribute(name);
      else element.setAttribute(name, value === true ? '' : value);
    }
  });
}

export default () =>
  createRoot(() => {
    const more = createCollapsible();

    const button = document.createElement('button');
    button.className = 'btn btn-outline';
    put(button, more.getTriggerProps());

    const text = document.createElement('p');
    text.textContent = 'It grows in the north east of India.';
    put(text, more.getContentProps());

    effect(() => {
      button.textContent = more.open() ? 'Less about Assam' : 'More about Assam';
      text.hidden = !more.open();
    });

    const box = document.createElement('div');
    box.className = 'grid w-64 gap-3';
    box.append(button, text);
    return box;
  });
