import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AlertDialog, Dialog, Popover, Tooltip } from '../src/libraries/brishstack/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  vi.restoreAllMocks();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;

test('a part used outside its Root says where it belongs', () => {
  expect(() => mount(() => <Dialog.Trigger>x</Dialog.Trigger>)).toThrow(/Dialog\.Root/);
  expect(() => mount(() => <Popover.Content>x</Popover.Content>)).toThrow(/Popover\.Root/);
  expect(() => mount(() => <Tooltip.Trigger>x</Tooltip.Trigger>)).toThrow(/Tooltip\.Root/);
});

test('a button part keeps type="button" as a button, and drops it for another tag', () => {
  mount(() => (
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content>
        <AlertDialog.Title>T</AlertDialog.Title>
        <AlertDialog.Description>D</AlertDialog.Description>
        <AlertDialog.Cancel as="button" id="c">
          no
        </AlertDialog.Cancel>
        <AlertDialog.Action as="a" id="a">
          yes
        </AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ));
  expect($('#c').getAttribute('type')).toBe('button');
  expect($('#a').hasAttribute('type')).toBe(false);
  dispose?.();
  host?.remove();
  mount(() => (
    <Popover.Root defaultOpen>
      <Popover.Trigger as="button" id="t">
        t
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Close as="a" id="close">
          x
        </Popover.Close>
      </Popover.Content>
    </Popover.Root>
  ));
  expect($('#t').getAttribute('type')).toBe('button');
  expect($('#close').hasAttribute('type')).toBe(false);
});

test('your own ref is filled on every part', () => {
  const seen: Record<string, HTMLElement> = {};
  const ref = (name: string) => (el: HTMLElement) => {
    seen[name] = el;
  };
  mount(() => (
    <>
      <Popover.Root defaultOpen>
        <Popover.Anchor ref={ref('anchor')} />
        <Popover.Trigger ref={ref('trigger')}>t</Popover.Trigger>
        <Popover.Content ref={ref('content')}>
          <Popover.Arrow ref={ref('arrow')} />
        </Popover.Content>
      </Popover.Root>
      <Tooltip.Root defaultOpen>
        <Tooltip.Trigger as="a" ref={ref('tipTrigger')}>
          t
        </Tooltip.Trigger>
        <Tooltip.Content ref={ref('tipContent')}>c</Tooltip.Content>
      </Tooltip.Root>
      <Dialog.Root defaultOpen>
        <Dialog.Overlay ref={ref('overlay')} />
        <Dialog.Content ref={ref('dialog')}>
          <Dialog.Title>T</Dialog.Title>
        </Dialog.Content>
      </Dialog.Root>
    </>
  ));
  expect(Object.keys(seen).sort()).toEqual(
    ['anchor', 'arrow', 'content', 'dialog', 'overlay', 'tipContent', 'tipTrigger', 'trigger'].sort(),
  );
});

test("your handlers run first, and preventDefault skips the tooltip's", () => {
  vi.useFakeTimers();
  const onPointerEnter = vi.fn((event: Event) => event.preventDefault());
  mount(() => (
    <Tooltip.Root openDelay={1}>
      <Tooltip.Trigger id="t" onPointerEnter={onPointerEnter}>
        t
      </Tooltip.Trigger>
      <Tooltip.Content>c</Tooltip.Content>
    </Tooltip.Root>
  ));
  $('#t').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse', cancelable: true }));
  vi.advanceTimersByTime(50);
  expect(onPointerEnter).toHaveBeenCalledTimes(1);
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
  vi.useRealTimers();
});
