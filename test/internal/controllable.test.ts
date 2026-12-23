import { createRoot, signal } from '@brishstack/js';
import { expect, test, vi } from 'vitest';
import { createControllable } from '../../src/internal/controllable.js';

test('uncontrolled: set stores the value and reports a change once', () => {
  createRoot(() => {
    const onChange = vi.fn();
    const [get, set] = createControllable({ defaultValue: false, onChange });
    expect(get()).toBe(false);
    set(true);
    expect(get()).toBe(true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
    set(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

test('uncontrolled: set accepts an updater', () => {
  createRoot(() => {
    const [get, set] = createControllable({ defaultValue: 1 });
    set((n) => n + 1);
    expect(get()).toBe(2);
  });
});

test('controlled: set only reports, and the value follows the parent', () => {
  createRoot(() => {
    const [open, setOpen] = signal(false);
    const onChange = vi.fn();
    const [get, set] = createControllable({ value: open, defaultValue: false, onChange });
    set(true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(get()).toBe(false);
    setOpen(true);
    expect(get()).toBe(true);
  });
});

test('controlled: a parent that refuses the change keeps its value (Review Focus 2)', () => {
  createRoot(() => {
    const onChange = vi.fn();
    const [get, set] = createControllable({ value: () => true, defaultValue: false, onChange });
    set(false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(get()).toBe(true);
  });
});

test('a value that becomes defined switches to controlled', () => {
  createRoot(() => {
    const [value, setValue] = signal<boolean | undefined>(undefined);
    const [get, set] = createControllable({ value, defaultValue: false });
    set(true);
    expect(get()).toBe(true);
    setValue(false);
    expect(get()).toBe(false);
    set(true);
    expect(get()).toBe(false);
  });
});
