import { type Renderable, splitProps } from '@brishstack/js';
import { type CalendarDate, toISODate } from '../internal/date.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { Segments } from '../internal/segments.js';
import { createDateField } from './create-date-field.js';

export type DateFieldRootProps = Omit<PartProps<'div'>, 'children'> & {
  value?: CalendarDate | null | undefined;
  defaultValue?: CalendarDate | null | undefined;
  /** A whole date, or `null` once a part is emptied. */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  disabled?: boolean | undefined;
  /** Submits the date as `YYYY-MM-DD` with the form. */
  name?: string | undefined;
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
    'disabled',
    'name',
    'labels',
  ]);
  const field = createDateField({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    locale: own.locale,
  });
  return (
    <Polymorphic tag="div" role="group" data-disabled={own.disabled ? '' : undefined} {...rest}>
      <Segments
        locale={field.locale}
        items={field.items}
        labels={own.labels}
        disabled={own.disabled}
        commit={field.commit}
      />
      {own.name !== undefined && (
        <input
          type="hidden"
          name={own.name}
          prop:value={field.value() ? toISODate(field.value() as CalendarDate) : ''}
        />
      )}
    </Polymorphic>
  );
}

/** A date field. */
export const DateField = { Root };
