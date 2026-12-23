/** A day on the Gregorian calendar, with no clock and no time zone. `month` is 1 to 12. */
export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

// Arithmetic is in UTC, where every day is 24 hours. `setUTCFullYear` keeps years below 100 as they are.
const utc = (year: number, month: number, day: number): Date => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
};
const fromUTC = (date: Date): CalendarDate => ({
  year: date.getUTCFullYear(),
  month: date.getUTCMonth() + 1,
  day: date.getUTCDate(),
});

export const toDate = (d: CalendarDate): Date => utc(d.year, d.month, d.day);
export const daysInMonth = (year: number, month: number): number => utc(year, month + 1, 0).getUTCDate();
export const addDays = (d: CalendarDate, days: number): CalendarDate => fromUTC(utc(d.year, d.month, d.day + days));
/** The same day in another month, or that month's last day if it is shorter. */
export function addMonths(d: CalendarDate, months: number): CalendarDate {
  const first = fromUTC(utc(d.year, d.month + months, 1));
  return { ...first, day: Math.min(d.day, daysInMonth(first.year, first.month)) };
}
/** 0 is Sunday. */
export const dayOfWeek = (d: CalendarDate): number => toDate(d).getUTCDay();
export const compareDates = (a: CalendarDate, b: CalendarDate): number => toDate(a).getTime() - toDate(b).getTime();
export const toISODate = (d: CalendarDate): string =>
  `${String(d.year).padStart(4, '0')}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;

export function parseDate(text: string): CalendarDate | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return;
  const d = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return toISODate(fromUTC(toDate(d))) === text ? d : undefined;
}

/** Today where the user is. */
export function today(): CalendarDate {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

export const defaultLocale = (): string => (typeof navigator === 'undefined' ? 'en-US' : navigator.language);

type WeekInfo = { firstDay: number; weekend: number[] };
/** Days are numbered 1 (Monday) to 7 (Sunday), as `Intl` numbers them. */
function weekInfo(locale: string): WeekInfo {
  const parsed = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
  const info = parsed.getWeekInfo?.() ?? parsed.weekInfo;
  if (info) return info;
  // shortcut: Firefox has no week data, so these are the common exceptions to Monday and Sat–Sun.
  // Pass `firstDayOfWeek` for a region that is not listed.
  const region = parsed.maximize().region ?? '';
  return {
    firstDay: 'US CA MX BR JP IN BD IL ZA PH PK'.includes(region) ? 7 : 'AF IR EG DZ SD'.includes(region) ? 6 : 1,
    weekend: [6, 7],
  };
}
/** 0 is Sunday. */
export const firstDayOfWeek = (locale: string): number => weekInfo(locale).firstDay % 7;
export const weekendDays = (locale: string): number[] => weekInfo(locale).weekend.map((day) => day % 7);
