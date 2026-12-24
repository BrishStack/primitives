import { useLocale } from '../internal/locale.js';
import { type Renderable, splitProps, untrack } from '@brishstack/js';
import { type CalendarDate, toISODate } from '../internal/date.js';
import { FormValue } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { Segments } from '../internal/segments.js';
import { createDateField } from './create-date-field.js';

export type DateFieldRootProps = Omit<PartProps<'div'>, 'children'> & {
  value?: CalendarDate | null | undefined;
  defaultValue?: CalendarDate | null | undefined;
  /** A whole date, or `null` once a part is emptied. */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  /** The calendar typed in, as `Calendar.Root` takes it. The value stays Gregorian. */
  calendar?: string | undefined;
  disabled?: boolean | undefined;
  /** Submits the date as `YYYY-MM-DD` with the form. */
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
  /** Dates that may not be chosen. */
  isInvalid?: ((date: CalendarDate) => boolean) | undefined;
  /** Names for the parts, in place of the locale's. */
  labels?: Partial<Record<'year' | 'month' | 'day', string>> | undefined;
};

/** A date typed part by part, in the locale's order. Name it with `aria-label`. */
function Root(props: DateFieldRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'locale',
    'calendar',
    'disabled',
    'name',
    'required',
    'labels',
    'isInvalid',
  ]);
  const locale = useLocale(() => own.locale);
  const field = createDateField({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    get locale() {
      return locale();
    },
    get calendar() {
      return own.calendar;
    },
    isInvalid: (date) => Boolean(own.isInvalid?.(date)),
  });
  return (
    <Polymorphic
      tag="div"
      role="group"
      data-disabled={own.disabled ? '' : undefined}
      data-invalid={field.invalid() ? '' : undefined}
      {...rest}
    >
      {/* Made again when the locale or calendar changes the parts. */}
      {[field.items].map((items) => (
        <Segments
          locale={untrack(() => field.locale)}
          items={items}
          labels={own.labels}
          disabled={own.disabled}
          commit={field.commit}
          invalid={field.invalid()}
        />
      ))}
      {own.name !== undefined && (
        <FormValue
          name={own.name}
          value={field.value() ? toISODate(field.value() as CalendarDate) : ''}
          required={own.required}
          disabled={own.disabled}
        />
      )}
    </Polymorphic>
  );
}

/** A date field. */
export const DateField = { Root };
