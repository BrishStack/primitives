# Checkbox

Yes or no, or mixed: for one box that stands for several others. For a setting that works at once, use a [Switch](switch.md).

```tsx live
import { For, signal } from '@brishstack/js';
import { Checkbox } from '@brishstack/primitives/checkbox';
import { Label } from '@brishstack/primitives/label';

const box = 'grid size-6 place-items-center rounded-sm border border-edge';
const letters = ['News', 'Offers'];

export default () => {
  const [chosen, setChosen] = signal(['News']);
  const all = () =>
    chosen().length === letters.length ||
    (chosen().length > 0 && 'indeterminate');

  return (
    <div class="grid gap-3">
      <div class="flex gap-2">
        <Checkbox.Root
          id="all-letters"
          class={box}
          checked={all()}
          onCheckedChange={(on) => setChosen(on ? letters : [])}
        >
          <Checkbox.Indicator>{all() === true ? '✓' : '–'}</Checkbox.Indicator>
        </Checkbox.Root>
        <Label for="all-letters">All letters</Label>
      </div>
      <For each={letters}>
        {(letter) => (
          <div class="ms-8 flex gap-2">
            <Checkbox.Root
              id={`letter-${letter}`}
              name="letters"
              value={letter}
              class={box}
              checked={chosen().includes(letter)}
              onCheckedChange={(on) =>
                setChosen(
                  on
                    ? [...chosen(), letter]
                    : chosen().filter((other) => other !== letter),
                )
              }
            >
              <Checkbox.Indicator>✓</Checkbox.Indicator>
            </Checkbox.Root>
            <Label for={`letter-${letter}`}>{letter}</Label>
          </div>
        )}
      </For>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

`checked` may be `'indeterminate'` (`aria-checked="mixed"`); a click on it checks it. `Indicator` is in the page only while checked or mixed. With `name` it submits with a form (`value`, default `on`). Keyboard: Space only, as for a native checkbox. A form reset puts it back to `defaultChecked`.

## Keys

| Key | Does |
| --- | --- |
| Space | checks or unchecks |
| Enter | nothing, as for a native checkbox |
