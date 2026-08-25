// All user-facing UI strings, per language. User-entered content (their day
// comments) is never translated. `{placeholders}` are filled in by t().
export const LANGUAGES = ['en', 'es'];

export const LANGUAGE_NAMES = { en: 'English', es: 'Español' };

const strings = {
  en: {
    // Tabs / headers
    'tab.diary': 'Today',
    'tab.history': 'History',
    'tab.stats': 'Statistics',

    // Settings screen
    'settings.title': 'Settings',
    'settings.theme': 'Theme',
    'settings.language': 'Language',
    'theme.light': 'Light',
    'theme.pastel': 'Pastel',
    'theme.dark': 'Dark',

    // Mood labels (keyed by mood key)
    'mood.sad': 'Sad',
    'mood.angry': 'Angry',
    'mood.neutral': 'Neutral',
    'mood.calm': 'Calm',
    'mood.happy': 'Happy',

    // Diary screen
    'diary.prompt': 'How was your day?',
    'diary.noteLabel': 'A note about today',
    'diary.placeholder':
      'What happened, how you felt, anything worth remembering…',
    'diary.save': 'Save today’s note',
    'diary.update': 'Update today’s note',
    'diary.pickFirst': 'Pick how your day felt first.',
    'diary.saved': 'Saved ✓',
    'diary.firstSaved': 'First saved: {when}',
    'diary.lastUpdated': 'Last updated: {when}',
    'diary.todaysChanges': 'Today’s changes',
    'diary.noComment': '(no comment)',

    // History screen
    'sort.date_desc': 'Newest',
    'sort.date_asc': 'Oldest',
    'sort.score_desc': 'Best mood',
    'sort.score_asc': 'Worst mood',
    'history.updated': 'Updated {when}',
    'history.savedAt': 'Saved {when}',
    'history.tapForChanges': 'tap for changes',
    'history.noChangeHistory': 'No change history.',
    'history.empty':
      'No notes yet. Head to the Today tab to write today’s entry.',

    // Stats screen
    'stats.empty':
      'No data yet. Save a few daily notes and your mood trends will appear here.',
    'stats.entries': 'Entries',
    'stats.avgMood': 'Avg mood (1–5)',
    'stats.streak': 'Day streak',
    'stats.mostCommon': 'Most common · {mood}',
    'stats.distribution': 'Mood distribution',
    'stats.overTime': 'Mood score over time',
    'stats.byWeekday': 'Average mood by day of week',
  },

  es: {
    // Tabs / headers
    'tab.diary': 'Hoy',
    'tab.history': 'Historial',
    'tab.stats': 'Estadísticas',

    // Settings screen
    'settings.title': 'Ajustes',
    'settings.theme': 'Tema',
    'settings.language': 'Idioma',
    'theme.light': 'Claro',
    'theme.pastel': 'Pastel',
    'theme.dark': 'Oscuro',

    // Mood labels
    'mood.sad': 'Triste',
    'mood.angry': 'Enojado',
    'mood.neutral': 'Neutral',
    'mood.calm': 'Tranquilo',
    'mood.happy': 'Feliz',

    // Diary screen
    'diary.prompt': '¿Cómo estuvo tu día?',
    'diary.noteLabel': 'Una nota sobre hoy',
    'diary.placeholder':
      'Qué pasó, cómo te sentiste, algo que valga la pena recordar…',
    'diary.save': 'Guardar nota de hoy',
    'diary.update': 'Actualizar nota de hoy',
    'diary.pickFirst': 'Primero elige cómo se sintió tu día.',
    'diary.saved': 'Guardado ✓',
    'diary.firstSaved': 'Guardado por primera vez: {when}',
    'diary.lastUpdated': 'Última actualización: {when}',
    'diary.todaysChanges': 'Cambios de hoy',
    'diary.noComment': '(sin comentario)',

    // History screen
    'sort.date_desc': 'Más reciente',
    'sort.date_asc': 'Más antiguo',
    'sort.score_desc': 'Mejor ánimo',
    'sort.score_asc': 'Peor ánimo',
    'history.updated': 'Actualizado {when}',
    'history.savedAt': 'Guardado {when}',
    'history.tapForChanges': 'toca para ver cambios',
    'history.noChangeHistory': 'Sin historial de cambios.',
    'history.empty':
      'Aún no hay notas. Ve a la pestaña Hoy para escribir la entrada de hoy.',

    // Stats screen
    'stats.empty':
      'Aún no hay datos. Guarda algunas notas diarias y tus tendencias de ánimo aparecerán aquí.',
    'stats.entries': 'Entradas',
    'stats.avgMood': 'Ánimo prom. (1–5)',
    'stats.streak': 'Racha de días',
    'stats.mostCommon': 'Más común · {mood}',
    'stats.distribution': 'Distribución del ánimo',
    'stats.overTime': 'Ánimo a lo largo del tiempo',
    'stats.byWeekday': 'Ánimo promedio por día de la semana',
  },
};

// Locale-aware names used by the date helpers (UI text too).
export const DATE_NAMES = {
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  es: {
    days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    daysShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
};

// Look up a string and interpolate {params}. Falls back to English, then the key.
export function translate(lang, key, params) {
  const table = strings[lang] || strings.en;
  let value = table[key] != null ? table[key] : strings.en[key];
  if (value == null) return key;
  if (params) {
    Object.keys(params).forEach((p) => {
      value = value.replace(`{${p}}`, params[p]);
    });
  }
  return value;
}

export default strings;
