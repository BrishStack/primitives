import { For } from '@brishstack/js';
import { render } from '@brishstack/web';
import { expect, test } from 'vitest';
import { Checkbox } from '../../src/checkbox/index.js';
import { ColorPicker } from '../../src/color-picker/index.js';
import { Combobox } from '../../src/combobox/index.js';
import { DatePicker } from '../../src/date-picker/index.js';
import { Listbox } from '../../src/listbox/index.js';
import { NumberInput } from '../../src/number-input/index.js';
import { PinInput } from '../../src/pin-input/index.js';
import { RadioGroup } from '../../src/radio-group/index.js';
import { Select } from '../../src/select/index.js';
import { Slider } from '../../src/slider/index.js';
import { Switch } from '../../src/switch/index.js';
import { TagsInput } from '../../src/tags-input/index.js';
import { ToggleGroup } from '../../src/toggle-group/index.js';

// What the guide "Forms" says about `<fieldset disabled>`, and about words that name a group.
test('a disabled fieldset stops what is inside, apart from the parts that the guide names', () => {
  const place = document.body.appendChild(document.createElement('div'));
  const views = {
    Checkbox: () => <Checkbox.Root />,
    Switch: () => <Switch.Root />,
    RadioGroup: () => (
      <RadioGroup.Root>
        <RadioGroup.Item value="a">A</RadioGroup.Item>
      </RadioGroup.Root>
    ),
    ToggleGroup: () => (
      <ToggleGroup.Root>
        <ToggleGroup.Item value="a">A</ToggleGroup.Item>
      </ToggleGroup.Root>
    ),
    Select: () => (
      <Select.Root>
        <Select.Trigger>A</Select.Trigger>
      </Select.Root>
    ),
    Combobox: () => (
      <Combobox.Root>
        <Combobox.Input />
      </Combobox.Root>
    ),
    DatePicker: () => (
      <DatePicker.Root>
        <DatePicker.Field />
        <DatePicker.Trigger>A</DatePicker.Trigger>
      </DatePicker.Root>
    ),
    NumberInput: () => (
      <NumberInput.Root>
        <NumberInput.Input />
      </NumberInput.Root>
    ),
    PinInput: () => (
      <PinInput.Root length={1}>
        <PinInput.Input index={0} />
      </PinInput.Root>
    ),
    TagsInput: () => (
      <TagsInput.Root>
        <TagsInput.Input />
      </TagsInput.Root>
    ),
    Slider: () => (
      <Slider.Root defaultValue={[1]}>
        <Slider.Thumb aria-label="A" />
      </Slider.Root>
    ),
    Listbox: () => (
      <Listbox.Root aria-label="A">
        <Listbox.Item value="a">A</Listbox.Item>
      </Listbox.Root>
    ),
    ColorPicker: () => (
      <ColorPicker.Root defaultValue="#ff0000">
        <ColorPicker.Area aria-label="A" />
      </ColorPicker.Root>
    ),
  };
  const stop = render(
    () => (
      <fieldset disabled>
        <For each={Object.entries(views)}>{([name, view]) => <div data-part={name}>{view()}</div>}</For>
      </fieldset>
    ),
    place,
  );
  const alive = [...place.querySelectorAll<HTMLElement>('[data-part]')].filter((part) =>
    [...part.querySelectorAll<HTMLElement>('*')].some((element) => {
      element.focus();
      return document.activeElement === element;
    }),
  );
  expect(alive.map((part) => part.dataset.part)).toEqual(['Slider', 'Listbox', 'ColorPicker']);
  stop();
  place.remove();
});

test('words beside a date name it, and say what is wrong', () => {
  const place = document.body.appendChild(document.createElement('div'));
  const stop = render(
    () => (
      <>
        <span id="from">First day</span>
        <DatePicker.Root>
          <DatePicker.Field aria-labelledby="from" aria-describedby="from-error" />
        </DatePicker.Root>
        <span id="from-error">Choose the first day.</span>
      </>
    ),
    place,
  );
  const group = place.querySelector('[role=group]');
  expect(group?.getAttribute('aria-labelledby')).toBe('from');
  expect(group?.getAttribute('aria-describedby')).toBe('from-error');
  stop();
  place.remove();
});
