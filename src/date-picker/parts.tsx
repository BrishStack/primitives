import { createContext, type Renderable, splitProps, useContext } from '@brishstack/js';
import { Calendar, type CalendarRootProps } from '../calendar/parts.js';
import { DateField, type DateFieldRootProps } from '../date-field/parts.js';
import { createControllable } from '../internal/controllable.js';
import type { CalendarDate } from '../internal/date.js';
import { Popover, type PopoverRootProps } from '../popover/parts.js';

interface Picker {
  value: () => CalendarDate | null;
  setValue: (value: CalendarDate | null) => void;
  close: () => void;
  options: DatePickerRootProps;
}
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
    'min',
    'max',
    'isDateUnavailable',
    'open',
    'defaultOpen',
    'onOpenChange',
    'children',
  ]);
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => own.value,
    defaultValue: own.defaultValue ?? null,
    onChange: (next) => own.onValueChange?.(next),
  });
  const [open, setOpen] = createControllable<boolean>({
    value: () => own.open,
    defaultValue: own.defaultOpen ?? false,
    onChange: (next) => own.onOpenChange?.(next),
  });
  return (
    <PickerContext.Provider value={{ value, setValue, close: () => setOpen(false), options: props }}>
      <Popover.Root {...rest} open={open()} onOpenChange={setOpen}>
        {own.children}
      </Popover.Root>
    </PickerContext.Provider>
  );
}

/** The typed field, kept in step with the calendar. */
function Field(props: Omit<DateFieldRootProps, 'value' | 'defaultValue' | 'onValueChange'>): Renderable {
  const picker = usePicker();
  return (
    <DateField.Root locale={picker.options.locale} {...props} value={picker.value()} onValueChange={picker.setValue} />
  );
}

/** A calendar inside `Content`. Choosing a day closes the picker. */
function PickerCalendar(props: Omit<CalendarRootProps, 'value' | 'defaultValue' | 'onValueChange'>): Renderable {
  const picker = usePicker();
  return (
    <Calendar.Root
      autoFocus={true}
      locale={picker.options.locale}
      min={picker.options.min}
      max={picker.options.max}
      isDateUnavailable={picker.options.isDateUnavailable}
      {...props}
      value={picker.value()}
      onValueChange={(date) => {
        picker.setValue(date);
        picker.close();
      }}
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
