# Languages and directions

The parts say almost nothing by themselves. So there is little to translate, and the rest follows the language of the page.

```tsx live height=330
import { For, signal } from '@brishstack/js';
import { DateField } from '@brishstack/primitives/date-field';
import { DirectionProvider } from '@brishstack/primitives/direction';
import { Slider } from '@brishstack/primitives/slider';

const pages = [
  { lang: 'en', dir: 'ltr', name: 'English', day: 'Day', cups: 'Cups' },
  { lang: 'ar-EG', dir: 'rtl', name: 'العربية', day: 'اليوم', cups: 'أكواب' },
] as const;

export default () => {
  const [at, setAt] = signal(1);

  return (
    <div class="grid justify-items-center gap-5">
      <button type="button" class="btn" onClick={() => setAt(1 - at())}>
        {pages[1 - at()]!.name}
      </button>
      <For each={[pages[at()]!]}>
        {(page) => (
          <DirectionProvider
            dir={page.dir}
            locale={page.lang}
            lang={page.lang}
            class="grid w-64 gap-5"
          >
            <DateField.Root
              aria-label={page.day}
              defaultValue={{ year: 2027, month: 3, day: 26 }}
              class="input flex gap-1 [&_input]:text-center"
            />
            <Slider.Root
              defaultValue={[30]}
              class="relative flex h-6 items-center"
            >
              <Slider.Track class="relative h-1.5 w-full rounded-full bg-edge">
                <Slider.Range class="h-full rounded-full bg-primary" />
              </Slider.Track>
              <Slider.Thumb
                aria-label={page.cups}
                class="size-6 -translate-x-1/2 rounded-full bg-primary rtl:translate-x-1/2"
              />
            </Slider.Root>
          </DirectionProvider>
        )}
      </For>
    </div>
  );
};
```

Change the language, then use the arrow keys on the date and on the slider.

## The whole page

Say it once, on the first element. Most apps need nothing more:

```html
<html lang="ar" dir="rtl"></html>
```

For one part of a page, or a language that changes while the app runs, there is [DirectionProvider](direction.md). It takes the direction and the language, and what opens at the end of the page follows it too.

## Dates and numbers

Calendar, DateField, TimeField, DatePicker, NumberInput and Carousel write with the digits, names and order of a language. They take it from the first of these that is there:

1. their own `locale`
2. the `locale` of the `DirectionProvider` around them
3. the language of the browser, **not** `lang` of the page

So give a `DirectionProvider` to an app with one language as well, or a visitor sees the days of the week in the language of their browser.

What you get stays the same in every language: a date is `{ year, month, day }`, and a number is a number. [Other calendars](calendar.md#other-calendars), such as the Persian one, are a choice of their own.

## The words you write

These are read out, and only you can write them:

| Component | Words |
| --- | --- |
| Dialog, Popover | `labels={{ close }}`, for a `Close` that has only an icon |
| TagsInput | `labels={{ remove: (tag) => … }}` |
| Toast | `label` of the `Viewport` |
| Command | `label` of the `Root` |
| Calendar, Carousel, Pagination | `aria-label` on `Previous` and `Next` |
| NumberInput | `aria-label` on `Increment` and `Decrement` |
| DateField, TimeField | nothing: the parts have their names in the language. `labels` changes them |
| Progress | `getValueLabel`, when a percentage is not what you mean |

A part without its words is a mistake that you cannot see. [How to find it](testing.md#find-what-has-no-name)

## Which keys turn around

Left and Right follow the eye: the key that points at something goes there. In a page that runs from right to left they turn around in tabs, toolbars, groups of buttons, menus, trees, sliders, splitters, the calendar, the colour picker and the boxes of a PinInput. Up, Down, Home and End stay.

`placement="bottom-start"` turns around too: `start` is the side where the text begins.

## Your own CSS

The parts have no look, so the last step is yours. Use sides that follow the text:

| In place of | Write | As a class |
| --- | --- | --- |
| `margin-left` | `margin-inline-start` | `ms-4` |
| `padding-right` | `padding-inline-end` | `pe-4` |
| `left: 0` | `inset-inline-start: 0` | `start-0` |
| `text-align: left` | `text-align: start` | `text-start` |

An arrow that points along the text has to be turned: `rtl:-scale-x-100`. A tick, a clock and a logo stay as they are.
