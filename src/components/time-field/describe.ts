import { describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { segmentsInside } from '../../internal/segments.js';
import {
  createTimeField,
  type TimeFieldApi,
  type TimeFieldOptions,
  timeText,
  type TimeValue,
} from './create-time-field.js';

export type TimeFieldRootOptions = Omit<TimeFieldOptions, 'value'> & {
  value?: TimeValue | null | undefined;
  /** Submits the time as `HH:MM:SS` with the form. */
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
};

/** A time typed part by part. Name it with `aria-label`. */
export const timeFieldParts = describe<TimeFieldRootOptions>()({
  name: 'TimeField',
  create: createTimeField,
  live: ['value'],
  root: part(
    'div',
    (field: TimeFieldApi, user: TimeFieldRootOptions) => ({
      props: field.getRootProps(),
      inside: [
        segmentsInside(field.segments),
        formValue({
          get name() {
            return user.name;
          },
          get value() {
            return timeText(field.value());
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
        'hourCycle',
        'showSeconds',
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
