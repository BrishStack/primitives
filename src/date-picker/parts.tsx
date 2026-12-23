import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { Calendar, type CalendarRootProps } from '../calendar/parts.js';
import { DateField, type DateFieldRootProps } from '../date-field/parts.js';
import { type CalendarDate, compareDates } from '../internal/date.js';
import { Popover, type PopoverRootProps } from '../popover/parts.js';
import { createDatePicker, type DatePickerApi } from './create-date-picker.js';

type Picker = DatePickerApi & { options: DatePickerRootProps };
const PickerContext = createContext<Picker | undefined>(undefined);

function usePicker(): Picker {
  const picker = useContext(PickerContext);
  if (!picker) throw new Error('@brishstack/primitives: a DatePicker part must be used inside <DatePicker.Root>.');
  return picker;
}

export type DatePickerRootProps = Omit<PopoverRootProps, 'children'> & {
  value?: CalendarDate | null | undefined;
  defaultValue?: CalendarDate | null | undefined;
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  locale?: string | undefined;
  /** The calendar the popup shows, for the popup and the typed field, as `Calendar.Root` takes it. */
  calendar?: string | undefined;
  min?: CalendarDate | undefined;
  max?: CalendarDate | undefined;
  isDateUnavailable?: ((date: CalendarDate) => boolean) | undefined;
  children?: Renderable;
};

function Root(props: DatePickerRootProps): Renderable {
  const [own, rest] = splitProps(props, [
    'value',
    'defaultValue',
    'onValueChange',
    'locale',
    'calendar',
    'min',
    'max',
    'isDateUnavailable',
    'open',
    'defaultOpen',
    'onOpenChange',
    'children',
  ]);
  const picker = createDatePicker({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (next) => own.onValueChange?.(next),
    open: () => own.open,
    defaultOpen: own.defaultOpen,
    onOpenChange: (next) => own.onOpenChange?.(next),
  });
  return (
    <PickerContext.Provider value={{ ...picker, options: props }}>
      <Popover.Root {...rest} open={picker.open()} onOpenChange={picker.setOpen}>
        {own.children}
      </Popover.Root>
    </PickerContext.Provider>
  );
}

const outside = (options: DatePickerRootProps, date: CalendarDate): boolean =>
  Boolean(
    (options.min && compareDates(date, options.min) < 0) ||
      (options.max && compareDates(date, options.max) > 0) ||
      options.isDateUnavailable?.(date),
  );

/** The typed field, kept in step with the calendar. */
function Field(props: Omit<DateFieldRootProps, 'value' | 'defaultValue' | 'onValueChange'>): Renderable {
  const picker = usePicker();
  return (
    <DateField.Root
      locale={picker.options.locale}
      calendar={picker.options.calendar}
      isInvalid={(date: CalendarDate) => outside(picker.options, date)}
      {...props}
      value={picker.value()}
      onValueChange={picker.setValue}
    />
  );
}

/** A calendar inside `Content`. Choosing a day closes the picker. */
function PickerCalendar(props: Omit<CalendarRootProps, 'value' | 'defaultValue' | 'onValueChange'>): Renderable {
  const picker = usePicker();
  return (
    <Calendar.Root
      autoFocus={true}
      locale={picker.options.locale}
      calendar={picker.options.calendar}
      min={picker.options.min}
      max={picker.options.max}
      isDateUnavailable={picker.options.isDateUnavailable}
      {...props}
      value={picker.value()}
      onValueChange={picker.select}
    />
  );
}

/** A date field with a calendar in a popover. */
export const DatePicker = {
  Root,
  Field,
  Trigger: Popover.Trigger,
  Content: Popover.Content,
  Calendar: PickerCalendar,
};
