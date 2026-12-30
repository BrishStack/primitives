import type { CalendarOptions } from '../calendar/create-calendar.js';
import type { DateFieldOptions } from '../date-field/create-date-field.js';
import { createControllable } from '../../internal/controllable.js';
import { type CalendarDate, compareDates } from '../../internal/date.js';
import { createPopover, type PopoverOptions } from '../popover/create-popover.js';

export interface DatePickerOptions extends PopoverOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  /** The calendar the popup shows, for the popup and the typed field, as `Calendar.Root` takes it. */
  calendar?: string | undefined;
  min?: CalendarDate | undefined;
  max?: CalendarDate | undefined;
  isDateUnavailable?: ((date: CalendarDate) => boolean) | undefined;
}

export type DatePickerApi = ReturnType<typeof createDatePicker>;

/** A date, and the popover its calendar is in. */
export function createDatePicker(options: DatePickerOptions = {}) {
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  const popover = createPopover(options);
  const select = (date: CalendarDate) => {
    setValue(date);
    popover.setOpen(false);
  };
  const fieldOptions = {
    value,
    onValueChange: setValue,
    get locale() {
      return options.locale;
    },
    get calendar() {
      return options.calendar;
    },
    isInvalid: (date) =>
      Boolean(
        (options.min && compareDates(date, options.min) < 0) ||
          (options.max && compareDates(date, options.max) > 0) ||
          options.isDateUnavailable?.(date),
      ),
  } satisfies DateFieldOptions;
  const calendarOptions = {
    value,
    onValueChange: select,
    get locale() {
      return options.locale;
    },
    get calendar() {
      return options.calendar;
    },
    get min() {
      return options.min;
    },
    get max() {
      return options.max;
    },
    isDateUnavailable: (date) => Boolean(options.isDateUnavailable?.(date)),
  } satisfies CalendarOptions;
  return {
    ...popover,
    value,
    setValue,
    /** Takes a day from the calendar, which closes it. */
    select,
    /** For the `createDateField` that types the same date. */
    fieldOptions,
    /** For the `createCalendar` in the popover. */
    calendarOptions,
  };
}
