export const SUBJECT_COLORS = {
  Mathematics: '#8b5cf6',
  Physics: '#38bdf8',
  Chemistry: '#f59e0b',
  Biology: '#34d399',
  'Computer Science': '#22d3ee',
  English: '#f472b6',
  History: '#fb923c',
  Economics: '#a3e635',
  Geography: '#2dd4bf',
  'General Studies': '#94a3b8',
};

export const SUBJECT_SUGGESTIONS = [
  ...Object.keys(SUBJECT_COLORS),
];

const EXTRA_PALETTE = [
  '#c084fc',
  '#60a5fa',
  '#fbbf24',
  '#4ade80',
  '#f87171',
  '#e879f9',
  '#22d3ee',
  '#facc15',
  '#fb7185',
  '#a78bfa',
];

export function getSubjectColor(name = '') {
  if (!name) return '#94a3b8';
  const match = Object.keys(SUBJECT_COLORS).find(
    (subject) => subject.toLowerCase() === name.trim().toLowerCase()
  );
  if (match) return SUBJECT_COLORS[match];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return EXTRA_PALETTE[Math.abs(hash) % EXTRA_PALETTE.length];
}

export const PRIORITIES = [
  { value: 'high', label: 'High', color: '#fb7185', rank: 3 },
  { value: 'medium', label: 'Medium', color: '#fbbf24', rank: 2 },
  { value: 'low', label: 'Low', color: '#38bdf8', rank: 1 },
];

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.value, priority])
);

export function priorityRank(priority) {
  return PRIORITY_MAP[priority]?.rank ?? 0;
}

export const BLOCK_TYPES = [
  { value: 'focus', label: 'Focus', color: '#8b5cf6' },
  { value: 'revision', label: 'Revision', color: '#22d3ee' },
  { value: 'class', label: 'Class', color: '#f59e0b' },
  { value: 'break', label: 'Break', color: '#34d399' },
];

export const BLOCK_TYPE_MAP = Object.fromEntries(
  BLOCK_TYPES.map((type) => [type.value, type])
);

export const ESTIMATE_PRESETS = [25, 45, 60, 90];
