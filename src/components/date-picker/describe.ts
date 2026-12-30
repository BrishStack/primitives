import { type CalendarRootOptions, calendarParts } from '../calendar/describe.js';
import { type DateFieldRootOptions, dateFieldParts } from '../date-field/describe.js';
import { describe, nested, outside } from '../../internal/describe.js';
import type { PopoverOptions } from '../popover/create-popover.js';
import { type PopoverRootOptions, popoverParts } from '../popover/describe.js';
import { createDatePicker, type DatePickerApi, type DatePickerOptions } from './create-date-picker.js';

export type DatePickerRootOptions = PopoverRootOptions &
  Omit<DatePickerOptions, keyof PopoverOptions | 'value'> & { value?: DatePickerOptions['defaultValue'] };
type FieldOptions = Omit<DateFieldRootOptions, 'value' | 'defaultValue' | 'onValueChange'>;
type CalendarPartOptions = Omit<CalendarRootOptions, 'value' | 'defaultValue' | 'onValueChange'>;

/** The family is a dialog's, so another kind of dialog may be around it. */
const its = (picker: Partial<DatePickerApi>): DatePickerApi => {
  if (!picker.calendarOptions) throw outside('DatePicker');
  return picker as DatePickerApi;
};

/** A date field with a calendar in a popover. */
export const datePickerParts = describe<DatePickerRootOptions>()({
  name: 'DatePicker',
  family: 'Dialog',
  create: createDatePicker,
  live: ['value', 'open'],
  parts: {
    /** The typed field, kept in step with the calendar. */
    Field: nested(dateFieldParts, (picker: DatePickerApi, user: FieldOptions) => {
      const { fieldOptions: ours } = its(picker);
      return {
        get value() {
          return ours.value();
        },
        onValueChange: ours.onValueChange,
        get locale() {
          return user.locale ?? ours.locale;
        },
        get calendar() {
          return user.calendar ?? ours.calendar;
        },
        isInvalid: (date) => (user.isInvalid ?? ours.isInvalid)(date),
      } satisfies DateFieldRootOptions;
    }),
    Trigger: popoverParts.parts.Trigger,
    Content: popoverParts.parts.Content,
    /** A calendar inside `Content`. Choosing a day closes the picker. */
    Calendar: nested(calendarParts, (picker: DatePickerApi, user: CalendarPartOptions) => {
      const { calendarOptions: ours } = its(picker);
      return {
        get value() {
          return ours.value();
        },
        onValueChange: ours.onValueChange,
        get locale() {
          return user.locale ?? ours.locale;
        },
        get calendar() {
          return user.calendar ?? ours.calendar;
        },
        get min() {
          return user.min ?? ours.min;
        },
        get max() {
          return user.max ?? ours.max;
        },
        isDateUnavailable: (date) => (user.isDateUnavailable ?? ours.isDateUnavailable)(date),
        get autoFocus() {
          return user.autoFocus ?? true;
        },
      } satisfies CalendarRootOptions;
    }),
  },
});
