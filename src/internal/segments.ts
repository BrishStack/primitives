// The editor behind DateField and TimeField: one small spinbutton for each part of the value.
import { untrack } from '@brishstack/signals';
import { each } from './describe.js';
import { rtlOf } from './direction.js';

export interface Segment {
  type: string;
  min: number;
  max: () => number;
  /** How many digits the largest value has; also the padding. */
  digits: number;
  /** How far PageUp and PageDown go. */
  page: number;
  /** Where the arrows start when the segment is empty. */
  start?: number | undefined;
  value: () => number | undefined;
  /** `partial` while more digits of the same number may follow. */
  set: (value: number | undefined, partial?: boolean) => void;
  /** Words for a value, such as a month's name. */
  text?: ((value: number) => string) | undefined;
  /** For a segment of words (AM and PM) in place of digits. */
  words?: string[] | undefined;
}

export interface SegmentsOptions {
  locale: string;
  /** The parts in order, with the separators between them as strings. */
  items: readonly Item[];
  readonly labels?: Partial<Record<string, string>> | undefined;
  readonly disabled?: boolean | undefined;
  invalid?: (() => boolean) | undefined;
  /** Focus left a segment: what was half typed is final. */
  commit: () => void;
}

export type Item = Segment | string;
export const isPart = (item: Item): item is Segment => typeof item !== 'string';
// Hebrew and Arabic letters, and the marks that `Intl` puts where a date is to go from right to left.
const rightToLeft = /[\u0590-\u08ff\u200f]/;
const letters = /\p{L}/u;

/**
 * The parts that stay in order from left to right in a right-to-left page too, each group in an array,
 * and the separators between those groups. As browsers place plain text: 09:35 is one group, the words
 * for AM and PM are often another, and a date with marks has one for each part.
 */
function groupsOf(items: readonly Item[], arabicDigits: boolean): (Item[] | string)[] {
  const groups: (Item[] | string)[] = [];
  let group: Item[] | undefined;
  let gap = '';
  // Numbers after a left-to-right word go on from left to right.
  let afterWord = false;
  for (const item of items) {
    if (!isPart(item)) {
      gap += item;
      continue;
    }
    const words = gap + (item.words?.[0] ?? '');
    const turns = rightToLeft.test(words);
    const numbers = !item.words && !(group?.at(-1) as Segment | undefined)?.words;
    // Plain text would tear "09 h 35" apart; it stays one group here.
    const joins = letters.test(gap) || (arabicDigits ? /^[:/.,]?$/ : /^[-:/.,]?$/).test(gap);
    if (group && !turns && (afterWord || (numbers && joins))) group.push(...(gap ? [gap] : []), item);
    else {
      group = [item];
      groups.push(gap, group);
    }
    afterWord = !turns && (afterWord || letters.test(words));
    gap = '';
  }
  return [...groups, gap].filter((entry) => entry !== '');
}

/** The parts in the groups to draw them in, and the props of the `input` of each. */
export function createSegments(props: SegmentsOptions) {
  const names = new Intl.DisplayNames(props.locale, { type: 'dateTimeField' });
  const plain = new Intl.NumberFormat(props.locale, { useGrouping: false });
  const digit = new Map<string, number>();
  for (let i = 0; i < 10; i++) {
    digit.set(plain.format(i), i);
    digit.set(String(i), i);
  }

  const groups = groupsOf(props.items, plain.format(0) === '٠');
  const parts = props.items.filter(isPart);
  const inputs = new Map<Segment, HTMLInputElement>();
  const step = (from: Segment, by: 1 | -1, order = parts) =>
    inputs.get(order[order.indexOf(from) + by] as Segment)?.focus();

  const getSegmentProps = (part: Segment) => {
    let typed = '';
    const show = (value: number | undefined) => {
      if (value === undefined) return '';
      if (part.words) return part.words[value] ?? '';
      return new Intl.NumberFormat(props.locale, { useGrouping: false, minimumIntegerDigits: part.digits }).format(
        value,
      );
    };
    const type = (data: string) => {
      if (part.words) {
        const letter = data.toLocaleLowerCase(props.locale);
        let found = part.words.findIndex((word) => word.toLocaleLowerCase(props.locale).startsWith(letter));
        if (found < 0) found = ['a', 'p'].indexOf(letter);
        if (found >= 0) part.set(found);
        return;
      }
      const next = digit.get(data);
      if (next === undefined) return;
      typed = Number(typed + next) > part.max() ? String(next) : typed + next;
      const number = Number(typed);
      const done = typed.length >= part.digits || number * 10 > part.max();
      if (number >= part.min) part.set(number, !done);
      if (done) {
        typed = '';
        step(part, 1);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const el = event.currentTarget as HTMLInputElement;
      if (event.altKey || event.ctrlKey || event.metaKey || props.disabled) return;
      // The group has a direction of its own; the field around it has that of the page.
      const rtl = rtlOf(el.parentElement?.parentElement);
      const seen = rtl ? [...groups].reverse().flat().filter(isPart) : parts;
      const value = part.value();
      const max = part.max();
      // Wraps round at both ends.
      const move = (by: number) => {
        const span = max - part.min + 1;
        if (value === undefined) part.set(part.start ?? (by > 0 ? part.min : max));
        else part.set(((((value - part.min + by) % span) + span) % span) + part.min);
      };
      if (event.key === 'ArrowUp') move(1);
      else if (event.key === 'ArrowDown') move(-1);
      else if (event.key === 'PageUp') move(part.page);
      else if (event.key === 'PageDown') move(-part.page);
      else if (event.key === 'Home') part.set(part.min);
      else if (event.key === 'End') part.set(max);
      else if (event.key === 'Backspace' || event.key === 'Delete') part.set(undefined);
      else if (event.key === 'ArrowRight') step(part, 1, seen);
      else if (event.key === 'ArrowLeft') step(part, -1, seen);
      else return;
      typed = '';
      event.preventDefault();
    };
    return {
      type: 'text',
      inputmode: part.words ? ('text' as const) : ('numeric' as const),
      role: 'spinbutton' as const,
      'data-segment': part.type,
      get 'data-placeholder'() {
        return part.value() === undefined ? '' : undefined;
      },
      get 'aria-label'() {
        return props.labels?.[part.type] ?? names.of(part.type);
      },
      get 'aria-invalid'() {
        return props.invalid?.() ? ('true' as const) : undefined;
      },
      'aria-valuemin': part.min,
      get 'aria-valuemax'() {
        return part.max();
      },
      get 'aria-valuenow'() {
        return part.value();
      },
      get 'aria-valuetext'() {
        const value = part.value();
        return value === undefined ? undefined : (part.text?.(value) ?? show(value));
      },
      size: part.digits,
      autocomplete: 'off',
      get disabled() {
        return props.disabled;
      },
      get value() {
        return show(part.value());
      },
      ref: (el: HTMLElement | undefined) => {
        if (el) inputs.set(part, el as HTMLInputElement);
        else inputs.delete(part);
      },
      onKeyDown,
      // Typing arrives here, also from on-screen keyboards, which send no usable key events.
      onInput: (event: Event) => {
        const el = event.currentTarget as HTMLInputElement;
        const data = (event as InputEvent).data;
        if (data) for (const character of data) type(character);
        el.value = untrack(() => show(part.value()));
      },
      onBlur: () => {
        typed = '';
        props.commit();
      },
    };
  };
  return { groups, getSegmentProps };
}

/** What a field of segments has inside, for its description. */
export const segmentsInside = (made: () => ReturnType<typeof createSegments>) =>
  each(
    () => made().groups,
    (group) => {
      const { getSegmentProps } = untrack(made);
      const draw = (item: Item) =>
        isPart(item)
          ? { tag: 'input' as const, props: getSegmentProps(item) }
          : { tag: 'span' as const, props: { 'aria-hidden': 'true' as const }, inside: [item] };
      if (typeof group === 'string') return draw(group);
      return {
        tag: 'span' as const,
        props: { dir: group.length > 1 ? ('ltr' as const) : undefined },
        inside: group.map(draw),
      };
    },
  );
