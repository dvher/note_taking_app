import * as SQLite from 'expo-sqlite';
import { MOOD_BY_KEY } from '../constants/moods';

// A single shared connection, opened lazily.
let dbPromise = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('diary.db');
  }
  return dbPromise;
}

// Create tables on first launch. Safe to call repeatedly.
export async function initDatabase() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,        -- local 'YYYY-MM-DD', one note per day
      emotion TEXT NOT NULL,            -- mood key: sad/angry/neutral/calm/happy
      score INTEGER NOT NULL,           -- 1..5 derived from the emotion
      comment TEXT,
      created_at TEXT NOT NULL,         -- ISO timestamp of first save
      updated_at TEXT NOT NULL          -- ISO timestamp of most recent save
    );

    -- Full history: one row appended on every create/update of a note,
    -- so the app can show exactly when each change was made.
    CREATE TABLE IF NOT EXISTS note_edits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      note_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      emotion TEXT NOT NULL,
      score INTEGER NOT NULL,
      comment TEXT,
      changed_at TEXT NOT NULL,
      FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_edits_note ON note_edits (note_id);
  `);
}

// Fetch the note for a given 'YYYY-MM-DD', or null if none yet.
export async function getNoteByDate(date) {
  const db = await getDb();
  return db.getFirstAsync('SELECT * FROM notes WHERE date = ?', [date]);
}

// Create or update the note for `date`. Always records an entry in note_edits.
// Returns the saved note row.
export async function saveNote({ date, emotion, comment }) {
  const db = await getDb();
  const mood = MOOD_BY_KEY[emotion];
  if (!mood) throw new Error(`Unknown emotion: ${emotion}`);
  const score = mood.score;
  const now = new Date().toISOString();
  const trimmedComment = comment != null ? comment.trim() : '';

  const existing = await getNoteByDate(date);
  let noteId;

  if (existing) {
    await db.runAsync(
      'UPDATE notes SET emotion = ?, score = ?, comment = ?, updated_at = ? WHERE id = ?',
      [emotion, score, trimmedComment, now, existing.id]
    );
    noteId = existing.id;
  } else {
    const result = await db.runAsync(
      'INSERT INTO notes (date, emotion, score, comment, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [date, emotion, score, trimmedComment, now, now]
    );
    noteId = result.lastInsertRowId;
  }

  await db.runAsync(
    'INSERT INTO note_edits (note_id, date, emotion, score, comment, changed_at) VALUES (?, ?, ?, ?, ?, ?)',
    [noteId, date, emotion, score, trimmedComment, now]
  );

  return getNoteByDate(date);
}

// Allowed sort options for the history screen.
export const SORT_OPTIONS = {
  date_desc: { label: 'Newest', orderBy: 'date DESC' },
  date_asc: { label: 'Oldest', orderBy: 'date ASC' },
  score_desc: { label: 'Best mood', orderBy: 'score DESC, date DESC' },
  score_asc: { label: 'Worst mood', orderBy: 'score ASC, date DESC' },
};

// All notes, ordered by the chosen sort key.
export async function getAllNotes(sortKey = 'date_desc') {
  const db = await getDb();
  const option = SORT_OPTIONS[sortKey] || SORT_OPTIONS.date_desc;
  return db.getAllAsync(`SELECT * FROM notes ORDER BY ${option.orderBy}`);
}

// The change log for one note, newest change first.
export async function getEditsForNote(noteId) {
  const db = await getDb();
  return db.getAllAsync(
    'SELECT * FROM note_edits WHERE note_id = ? ORDER BY changed_at DESC',
    [noteId]
  );
}

// Every note ordered chronologically (oldest first) for trend charts.
export async function getNotesChronological() {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM notes ORDER BY date ASC');
}
