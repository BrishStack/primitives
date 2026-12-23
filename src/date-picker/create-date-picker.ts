import { createControllable } from '../internal/controllable.js';
import type { CalendarDate } from '../internal/date.js';

export interface DatePickerOptions {
  value?: (() => CalendarDate | null | undefined) | undefined;
  defaultValue?: CalendarDate | null | undefined;
  onValueChange?: ((value: CalendarDate | null) => void) | undefined;
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
}

export type DatePickerApi = ReturnType<typeof createDatePicker>;

/** The date a picker holds and whether its calendar is open. */
export function createDatePicker(options: DatePickerOptions = {}) {
  const [value, setValue] = createControllable<CalendarDate | null>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? null,
    onChange: (next) => options.onValueChange?.(next),
  });
  const [open, setOpen] = createControllable<boolean>({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (next) => options.onOpenChange?.(next),
  });
  return {
    value,
    setValue,
    open,
    setOpen,
    /** Takes a day from the calendar, which closes it. */
    select(date: CalendarDate) {
      setValue(date);
      setOpen(false);
    },
  };
}
