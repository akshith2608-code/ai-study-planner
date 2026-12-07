export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function formatMinutes(minutes) {
  const safe = Math.max(0, Math.round(Number(minutes) || 0));
  if (safe < 60) return `${safe}m`;
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export function formatHours(minutes) {
  const hours = (Number(minutes) || 0) / 60;
  if (hours === 0) return '0h';
  return `${hours.toFixed(hours >= 10 ? 0 : 1).replace(/\.0$/, '')}h`;
}

export function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
