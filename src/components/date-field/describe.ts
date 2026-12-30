import { describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { type CalendarDate, toISODate } from '../../internal/date.js';
import { segmentsInside } from '../../internal/segments.js';
import { createDateField, type DateFieldApi, type DateFieldOptions } from './create-date-field.js';

export type DateFieldRootOptions = Omit<DateFieldOptions, 'value'> & {
  value?: CalendarDate | null | undefined;
  /** Submits the date as `YYYY-MM-DD` with the form. */
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
};

/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
export const dateFieldParts = describe<DateFieldRootOptions>()({
  name: 'DateField',
  create: createDateField,
  live: ['value'],
  root: part(
    'div',
    (field: DateFieldApi, user: DateFieldRootOptions) => ({
      props: field.getRootProps(),
      inside: [
        segmentsInside(field.segments),
        formValue({
          get name() {
            return user.name;
          },
          get value() {
            const date = field.value();
            return date ? toISODate(date) : '';
          },
          get required() {
            return user.required;
          },
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    {
      own: [
        'value',
        'defaultValue',
        'onValueChange',
        'locale',
        'calendar',
        'isInvalid',
        'disabled',
        'name',
        'required',
        'labels',
      ],
      yields: ['role', 'data-disabled', 'data-invalid'],
    },
  ),
  parts: {},
});
