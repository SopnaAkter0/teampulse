const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function utcDate(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function isWeekend(d: Date) {
  const day = d.getUTCDay();
  return day === 0 || day === 6;
}

/** Calendar date of working day `n` (0 = first working day on or after start). Weekends skipped. */
export function workingDayDate(start: Date, n: number): Date {
  const d = utcDate(start);
  while (isWeekend(d)) d.setUTCDate(d.getUTCDate() + 1);
  let left = Math.max(0, Math.floor(n));
  const weeks = Math.floor(left / 5);
  d.setUTCDate(d.getUTCDate() + weeks * 7);
  left -= weeks * 5;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (!isWeekend(d)) left--;
  }
  return d;
}

export function formatShort(d: Date) {
  return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatLong(d: Date) {
  return `${DOW[d.getUTCDay()]}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/** "Jan 18–27" style range for a task occupying days [es, ef). */
export function formatRange(start: Date, es: number, ef: number) {
  const a = workingDayDate(start, es);
  const b = workingDayDate(start, Math.max(es, ef - 1));
  if (a.getUTCMonth() === b.getUTCMonth()) return `${formatShort(a)}–${b.getUTCDate()}`;
  return `${formatShort(a)}–${formatShort(b)}`;
}

/** Last working day of a project lasting `totalDays`. */
export function finishDate(start: Date, totalDays: number) {
  return workingDayDate(start, Math.max(0, totalDays - 1));
}

/** Parse yyyy-mm-dd as a UTC date. */
export function parseDateInput(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toDateInput(d: Date) {
  return d.toISOString().slice(0, 10);
}
