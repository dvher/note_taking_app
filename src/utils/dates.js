// Date helpers. All "day" values are stored as local 'YYYY-MM-DD' strings so a
// note always belongs to the calendar day it was written on (no UTC drift).
// Display helpers take a `lang` ('en' | 'es') so weekday/month names localize.
import { DATE_NAMES } from '../i18n/translations';

function names(lang) {
  return DATE_NAMES[lang] || DATE_NAMES.en;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

// Local calendar date as 'YYYY-MM-DD'.
export function todayISO() {
  return toISODate(new Date());
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Parse a 'YYYY-MM-DD' string into a local Date (avoids UTC parsing of new Date(str)).
export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Full weekday name, localized.
export function dayOfWeek(iso, lang = 'en') {
  return names(lang).days[parseISODate(iso).getDay()];
}

export function dayOfWeekShort(iso, lang = 'en') {
  return names(lang).daysShort[parseISODate(iso).getDay()];
}

// Localized short weekday labels (Sun..Sat order) for charts.
export function weekdayLabels(lang = 'en') {
  return names(lang).daysShort;
}

// Index 0=Sunday ... 6=Saturday.
export function dayOfWeekIndex(iso) {
  return parseISODate(iso).getDay();
}

// Localized long date: 'Jun 7, 2026' (en) / '7 jun 2026' (es).
export function formatLongDate(iso, lang = 'en') {
  const d = parseISODate(iso);
  const month = names(lang).months[d.getMonth()];
  if (lang === 'es') {
    return `${d.getDate()} ${month} ${d.getFullYear()}`;
  }
  return `${month} ${d.getDate()}, ${d.getFullYear()}`;
}

// Clock part. English uses 12h (3:04 PM); Spanish uses 24h (15:04).
export function formatTime(isoTimestamp, lang = 'en') {
  const d = new Date(isoTimestamp);
  if (lang === 'es') {
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${pad(d.getMinutes())} ${ampm}`;
}

// Human readable date + time for an ISO timestamp.
export function formatDateTime(isoTimestamp, lang = 'en') {
  const d = new Date(isoTimestamp);
  const month = names(lang).months[d.getMonth()];
  const datePart =
    lang === 'es'
      ? `${d.getDate()} ${month} ${d.getFullYear()}`
      : `${month} ${d.getDate()}, ${d.getFullYear()}`;
  return `${datePart} · ${formatTime(isoTimestamp, lang)}`;
}
