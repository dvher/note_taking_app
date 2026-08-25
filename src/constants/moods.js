// The five selectable emotions for a day.
// `score` (1..5) maps each named emotion onto a negative->positive scale so the
// statistics screen can compute averages, trends and day-of-week comparisons.
export const MOODS = [
  { key: 'sad', label: 'Sad', emoji: '😢', score: 1, color: '#5b6dcd' },
  { key: 'angry', label: 'Angry', emoji: '😠', score: 2, color: '#e0564a' },
  { key: 'neutral', label: 'Neutral', emoji: '😐', score: 3, color: '#9aa0a6' },
  { key: 'calm', label: 'Calm', emoji: '😌', score: 4, color: '#43b3a0' },
  { key: 'happy', label: 'Happy', emoji: '😄', score: 5, color: '#f2b134' },
];

// Quick lookup by emotion key, e.g. MOOD_BY_KEY['happy'].
export const MOOD_BY_KEY = MOODS.reduce((acc, m) => {
  acc[m.key] = m;
  return acc;
}, {});
