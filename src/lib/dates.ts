import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  subMonths,
  isWithinInterval,
  parseISO,
  eachDayOfInterval,
  eachMonthOfInterval,
} from 'date-fns';

export function formatDate(date: string | Date, fmt = 'MMM d, yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function relativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const day = 86400000;
  if (diff < day && now.getDate() === d.getDate()) return 'Today';
  if (diff < day * 2) return 'Yesterday';
  if (diff < day * 7) return format(d, 'EEEE');
  return format(d, 'MMM d, yyyy');
}

export function monthKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(startOfMonth(d), 'yyyy-MM-dd');
}

export function monthLabel(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMMM yyyy');
}

export function isThisMonth(dateStr: string): boolean {
  const d = parseISO(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export function getMonthRange(date: Date = new Date()) {
  return { start: startOfMonth(date), end: endOfMonth(date) };
}

export function getWeekRange(date: Date = new Date()) {
  return { start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) };
}

export function getYearRange(date: Date = new Date()) {
  return { start: startOfYear(date), end: endOfYear(date) };
}

export function inRange(dateStr: string, start: Date, end: Date): boolean {
  return isWithinInterval(parseISO(dateStr), { start, end });
}

export function lastNMonths(n: number): Date[] {
  const months: Date[] = [];
  let d = new Date();
  for (let i = 0; i < n; i++) {
    months.push(d);
    d = subMonths(d, 1);
  }
  return months.reverse();
}

export function daysInMonth(date: Date = new Date()): Date[] {
  return eachDayOfInterval({ start: startOfMonth(date), end: endOfMonth(date) });
}

export function monthsInYear(date: Date = new Date()): Date[] {
  return eachMonthOfInterval({ start: startOfYear(date), end: endOfYear(date) });
}

export function shortMonth(date: Date): string {
  return format(date, 'MMM');
}
