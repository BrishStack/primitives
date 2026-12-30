import { type Component, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { Polymorphic } from '../../src/libraries/brishstack/internal/polymorphic.js';

let host: HTMLElement;
let dispose: () => void;
const mount = (view: () => ReturnType<Component>) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view, host);
  return host;
};
afterEach(() => {
  dispose();
  host.remove();
});

test('renders its default tag with the props', () => {
  mount(() => (
    <Polymorphic tag="button" type="button" data-x="1">
      Go
    </Polymorphic>
  ));
  const el = host.firstElementChild as HTMLElement;
  expect(el.localName).toBe('button');
  expect(el.getAttribute('data-x')).toBe('1');
  expect(el.textContent).toBe('Go');
});

test('as swaps the tag', () => {
  mount(() => <Polymorphic tag="button" as="a" href="/x" />);
  const el = host.firstElementChild as HTMLElement;
  expect(el.localName).toBe('a');
  expect(el.getAttribute('href')).toBe('/x');
});

test('as accepts a component, which receives the props', () => {
  const Card: Component<{ 'data-x'?: string }> = (props) => <section data-seen={props['data-x']} />;
  mount(() => <Polymorphic tag="div" as={Card} data-x="7" />);
  expect(host.firstElementChild?.getAttribute('data-seen')).toBe('7');
});

test('render receives the merged props', () => {
  mount(() => <Polymorphic tag="div" data-a="1" render={(props) => <span {...props} data-b="2" />} />);
  const el = host.firstElementChild as HTMLElement;
  expect(el.localName).toBe('span');
  expect(el.getAttribute('data-a')).toBe('1');
  expect(el.getAttribute('data-b')).toBe('2');
});

test('a reactive prop keeps updating the element', () => {
  const [state, setState] = signal('closed');
  const props = {
    get 'data-state'() {
      return state();
    },
  };
  mount(() => <Polymorphic tag="div" {...props} />);
  const el = host.firstElementChild as HTMLElement;
  expect(el.getAttribute('data-state')).toBe('closed');
  setState('open');
  expect(el.getAttribute('data-state')).toBe('open');
});
