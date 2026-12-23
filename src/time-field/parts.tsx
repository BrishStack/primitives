import { type Renderable, splitProps } from '@brishstack/js';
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
    'labels',
  ]);
  const field = createTimeField({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    locale: own.locale,
    hourCycle: own.hourCycle,
    showSeconds: own.showSeconds,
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
        <input type="hidden" name={own.name} prop:value={timeText(field.value())} disabled={own.disabled} />
      )}
    </Polymorphic>
  );
}

/** A time field. */
export const TimeField = { Root };
