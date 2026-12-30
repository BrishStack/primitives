import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type DatePickerRootOptions, datePickerParts } from '../../../components/date-picker/describe.js';

export type DatePickerRootProps = DatePickerRootOptions & { children?: Renderable };

/** A date field with a calendar in a popover. */
export const DatePicker = brishParts(datePickerParts);
