export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Local-time date (not UTC) -> "YYYY-MM-DD" */
export function toISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** Monday = 0 ... Sunday = 6 */
export function mondayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

export function formatDateShort(iso) {
  const date = parseISODate(iso);
  if (!date) return 'No date';
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
}

export function formatDateLong(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateMedium(iso) {
  const date = parseISODate(iso);
  if (!date) return '—';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getDueMeta(iso) {
  const today = todayISO();
  if (!iso) {
    return { label: 'No due date', tone: 'muted', overdue: false, dueToday: false };
  }
  if (iso === today) {
    return { label: 'Due today', tone: 'warn', overdue: false, dueToday: true };
  }
  const tomorrow = toISODate(addDays(new Date(), 1));
  const yesterday = toISODate(addDays(new Date(), -1));
  if (iso === tomorrow) {
    return { label: 'Tomorrow', tone: 'normal', overdue: false, dueToday: false };
  }
  if (iso === yesterday) {
    return { label: 'Overdue · yesterday', tone: 'danger', overdue: true, dueToday: false };
  }
  if (iso < today) {
    return { label: `Overdue · ${formatDateShort(iso)}`, tone: 'danger', overdue: true, dueToday: false };
  }
  return { label: formatDateShort(iso), tone: 'normal', overdue: false, dueToday: false };
}

export function relativeDateLabel(iso) {
  const today = todayISO();
  const tomorrow = toISODate(addDays(new Date(), 1));
  if (iso === today) return 'Today';
  if (iso === tomorrow) return 'Tomorrow';
  return formatDateShort(iso);
}

/** "09:30" -> 570 */
export function timeToMinutes(value) {
  if (!value || typeof value !== 'string') return 0;
  const [h, m] = value.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** 570 -> "09:30" */
export function minutesToTime(total) {
  const safe = Math.max(0, Math.min(24 * 60 - 1, Math.round(total)));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime(value) {
  const minutes = timeToMinutes(value);
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function blockDuration(block) {
  return Math.max(0, timeToMinutes(block.end) - timeToMinutes(block.start));
}

export function lastNDates(days = 7, endDate = new Date()) {
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(endDate, index - (days - 1));
    return toISODate(date);
  });
}
