import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MOODS, MOOD_BY_KEY } from '../constants/moods';
import { getNoteByDate, saveNote, getEditsForNote } from '../db/database';
import {
  todayISO,
  dayOfWeek,
  formatLongDate,
  formatDateTime,
  formatTime,
} from '../utils/dates';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';

export default function DiaryScreen() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const today = todayISO();
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');
  const [note, setNote] = useState(null);
  const [edits, setEdits] = useState([]);
  const [statusKey, setStatusKey] = useState(''); // i18n key, re-translates on lang change

  const load = useCallback(async () => {
    const existing = await getNoteByDate(today);
    setNote(existing);
    if (existing) {
      setSelected(existing.emotion);
      setComment(existing.comment || '');
      setEdits(await getEditsForNote(existing.id));
    } else {
      setSelected(null);
      setComment('');
      setEdits([]);
    }
    setStatusKey('');
  }, [today]);

  // Reload whenever the tab gains focus (e.g. returning from another screen).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onSave = async () => {
    if (!selected) {
      setStatusKey('diary.pickFirst');
      return;
    }
    const saved = await saveNote({ date: today, emotion: selected, comment });
    setNote(saved);
    setEdits(await getEditsForNote(saved.id));
    setStatusKey('diary.saved');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.weekday}>{dayOfWeek(today, lang)}</Text>
        <Text style={styles.date}>{formatLongDate(today, lang)}</Text>

        <Text style={styles.prompt}>{t('diary.prompt')}</Text>
        <View style={styles.moodRow}>
          {MOODS.map((mood) => {
            const active = selected === mood.key;
            return (
              <TouchableOpacity
                key={mood.key}
                style={[
                  styles.moodButton,
                  active && { borderColor: mood.color, backgroundColor: mood.color + '22' },
                ]}
                onPress={() => setSelected(mood.key)}
                activeOpacity={0.7}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={[styles.moodLabel, active && { color: mood.color }]}>
                  {t(`mood.${mood.key}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.prompt}>{t('diary.noteLabel')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('diary.placeholder')}
          placeholderTextColor={colors.muted}
          value={comment}
          onChangeText={setComment}
          multiline
          scrollEnabled
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.saveButton} onPress={onSave} activeOpacity={0.85}>
          <Text style={styles.saveText}>
            {note ? t('diary.update') : t('diary.save')}
          </Text>
        </TouchableOpacity>

        {!!statusKey && <Text style={styles.status}>{t(statusKey)}</Text>}

        {note && (
          <View style={styles.metaBox}>
            <Text style={styles.metaLine}>
              {t('diary.firstSaved', { when: formatDateTime(note.created_at, lang) })}
            </Text>
            <Text style={styles.metaLine}>
              {t('diary.lastUpdated', { when: formatDateTime(note.updated_at, lang) })}
            </Text>
          </View>
        )}

        {edits.length > 1 && (
          <View style={styles.historyBox}>
            <Text style={styles.historyTitle}>{t('diary.todaysChanges')}</Text>
            {edits.map((e) => (
              <View key={e.id} style={styles.historyRow}>
                <Text style={styles.historyEmoji}>
                  {MOOD_BY_KEY[e.emotion]?.emoji}
                </Text>
                <Text style={styles.historyTime}>{formatTime(e.changed_at, lang)}</Text>
                <Text style={styles.historyComment} numberOfLines={1}>
                  {e.comment ? e.comment : t('diary.noComment')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: c.bg },
    container: { padding: 20, paddingBottom: 48 },
    weekday: { color: c.accent, fontSize: 16, fontWeight: '700', letterSpacing: 1 },
    date: { color: c.text, fontSize: 28, fontWeight: '800', marginBottom: 8 },
    prompt: {
      color: c.text,
      fontSize: 16,
      fontWeight: '700',
      marginTop: 24,
      marginBottom: 12,
    },
    moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
    moodButton: {
      flex: 1,
      marginHorizontal: 3,
      paddingVertical: 12,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: c.border,
      alignItems: 'center',
      backgroundColor: c.card,
    },
    moodEmoji: { fontSize: 26 },
    moodLabel: { color: c.muted, fontSize: 11, marginTop: 4, fontWeight: '600' },
    input: {
      height: 160,
      backgroundColor: c.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: c.border,
      color: c.text,
      padding: 14,
      fontSize: 15,
      lineHeight: 21,
    },
    saveButton: {
      marginTop: 20,
      backgroundColor: c.accent,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
    },
    saveText: { color: c.onAccent, fontSize: 16, fontWeight: '800' },
    status: { color: c.accent, textAlign: 'center', marginTop: 12, fontWeight: '600' },
    metaBox: {
      marginTop: 20,
      padding: 14,
      backgroundColor: c.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    metaLine: { color: c.muted, fontSize: 13, marginVertical: 2 },
    historyBox: {
      marginTop: 16,
      padding: 14,
      backgroundColor: c.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
    },
    historyTitle: { color: c.text, fontWeight: '700', marginBottom: 10 },
    historyRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
    historyEmoji: { fontSize: 16, width: 26 },
    historyTime: { color: c.accent, fontSize: 12, width: 78, fontWeight: '600' },
    historyComment: { color: c.muted, fontSize: 13, flex: 1 },
  });
}
