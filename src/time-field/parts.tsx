import { useLocale } from '../internal/locale.js';
import { type Renderable, splitProps, untrack } from '@brishstack/js';
import { FormValue } from '../internal/form-input.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { Segments } from '../internal/segments.js';
import { createTimeField, type TimeValue, timeText } from './create-time-field.js';

export type TimeFieldRootProps = Omit<PartProps<'div'>, 'children'> & {
  value?: TimeValue | null | undefined;
  defaultValue?: TimeValue | null | undefined;
  onValueChange?: ((value: TimeValue | null) => void) | undefined;
  locale?: string | undefined;
  /** 12 or 24. By default the locale's. */
  hourCycle?: 12 | 24 | undefined;
  showSeconds?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Submits the time as `HH:MM:SS` with the form. */
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
  labels?: Partial<Record<'hour' | 'minute' | 'second' | 'dayPeriod', string>> | undefined;
};

/** A time typed part by part. Name it with `aria-label`. */
function Root(props: TimeFieldRootProps): Renderable {
  const [own, rest] = splitProps(props, [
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
  ]);
  const locale = useLocale(() => own.locale);
  const field = createTimeField({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    get locale() {
      return locale();
    },
    get hourCycle() {
      return own.hourCycle;
    },
    get showSeconds() {
      return own.showSeconds;
    },
  });
  return (
    <Polymorphic tag="div" role="group" data-disabled={own.disabled ? '' : undefined} {...rest}>
      {/* Made again when the locale or options change the parts. */}
      {[field.items].map((items) => (
        <Segments
          locale={untrack(() => field.locale)}
          items={items}
          labels={own.labels}
          disabled={own.disabled}
          commit={field.commit}
        />
      ))}
      {own.name !== undefined && (
        <FormValue name={own.name} value={timeText(field.value())} required={own.required} disabled={own.disabled} />
      )}
    </Polymorphic>
  );
}

/** A time field. */
export const TimeField = { Root };
