# Toggle

A button that stays pressed until pressed again, such as Bold in an editor. For a setting, use a [Switch](switch.md).

```tsx live
import { signal } from '@brishstack/js';
import { Toggle } from '@brishstack/primitives/toggle';

export default () => {
  const [bold, setBold] = signal(false);

  return (
    <>
      <Toggle
        aria-label="Bold"
        pressed={bold()}
        onPressedChange={setBold}
        class="btn data-[state=on]:bg-primary data-[state=on]:text-on-primary"
      >
        B
      </Toggle>
      <p class={bold() ? 'font-bold' : undefined}>Good tea takes time.</p>
    </>
  );
};
```

The classes are only an example: the button has no styles of its own.

`aria-pressed`, `data-state` (`on`, `off`). Options: `pressed`, `defaultPressed`, `onPressedChange`, `disabled`. Keyboard: Space and Enter.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | presses or releases |
