import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOOD_BY_KEY } from '../constants/moods';
import { getAllNotes, getEditsForNote, SORT_OPTIONS } from '../db/database';
import { dayOfWeek, formatLongDate, formatDateTime } from '../utils/dates';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';

const SORT_PREF_KEY = 'history.sort';
const SORT_KEYS = Object.keys(SORT_OPTIONS);

export default function HistoryScreen() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [sortKey, setSortKey] = useState('date_desc');
  const [notes, setNotes] = useState([]);
  const [expanded, setExpanded] = useState(null); // note id whose change log is open
  const [editsById, setEditsById] = useState({});

  const load = useCallback(async (key) => {
    const data = await getAllNotes(key);
    setNotes(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const stored = await AsyncStorage.getItem(SORT_PREF_KEY);
        const key = stored && SORT_OPTIONS[stored] ? stored : 'date_desc';
        setSortKey(key);
        await load(key);
      })();
    }, [load])
  );

  const changeSort = async (key) => {
    setSortKey(key);
    await AsyncStorage.setItem(SORT_PREF_KEY, key);
    await load(key);
  };

  const toggleExpand = async (note) => {
    if (expanded === note.id) {
      setExpanded(null);
      return;
    }
    if (!editsById[note.id]) {
      const edits = await getEditsForNote(note.id);
      setEditsById((prev) => ({ ...prev, [note.id]: edits }));
    }
    setExpanded(note.id);
  };

  const renderItem = ({ item }) => {
    const mood = MOOD_BY_KEY[item.emotion];
    const isOpen = expanded === item.id;
    const edits = editsById[item.id] || [];
    const wasEdited = item.updated_at !== item.created_at;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleExpand(item)}
        activeOpacity={0.85}
      >
        <View style={styles.cardTop}>
          <Text style={styles.emoji}>{mood?.emoji}</Text>
          <View style={styles.cardHead}>
            <Text style={styles.weekday}>{dayOfWeek(item.date, lang)}</Text>
            <Text style={styles.date}>{formatLongDate(item.date, lang)}</Text>
          </View>
          <View style={[styles.moodTag, { backgroundColor: (mood?.color || colors.muted) + '22' }]}>
            <Text style={[styles.moodTagText, { color: mood?.color || colors.muted }]}>
              {t(`mood.${item.emotion}`)}
            </Text>
          </View>
        </View>

        {!!item.comment && <Text style={styles.comment}>{item.comment}</Text>}

        <Text style={styles.updated}>
          {wasEdited
            ? t('history.updated', { when: formatDateTime(item.updated_at, lang) })
            : t('history.savedAt', { when: formatDateTime(item.created_at, lang) })}
          {`  ·  ${t('history.tapForChanges')}`}
        </Text>

        {isOpen && (
          <View style={styles.editLog}>
            {edits.length === 0 ? (
              <Text style={styles.editEmpty}>{t('history.noChangeHistory')}</Text>
            ) : (
              edits.map((e) => (
                <View key={e.id} style={styles.editItem}>
                  <View style={styles.editHeader}>
                    <Text style={styles.editEmoji}>{MOOD_BY_KEY[e.emotion]?.emoji}</Text>
                    <Text style={styles.editMood}>{t(`mood.${e.emotion}`)}</Text>
                    <Text style={styles.editWhen}>{formatDateTime(e.changed_at, lang)}</Text>
                  </View>
                  <Text style={styles.editComment}>
                    {e.comment ? e.comment : t('diary.noComment')}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.flex}>
      <View style={styles.sortBar}>
        {SORT_KEYS.map((key) => {
          const active = sortKey === key;
          return (
            <TouchableOpacity
              key={key}
              style={[styles.sortChip, active && styles.sortChipActive]}
              onPress={() => changeSort(key)}
            >
              <Text style={[styles.sortText, active && styles.sortTextActive]}>
                {t(`sort.${key}`)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>{t('history.empty')}</Text>}
      />
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: c.bg },
    sortBar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 12,
      paddingTop: 12,
      paddingBottom: 4,
    },
    sortChip: {
      paddingVertical: 7,
      paddingHorizontal: 14,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.border,
      margin: 4,
      backgroundColor: c.card,
    },
    sortChipActive: { backgroundColor: c.accent, borderColor: c.accent },
    sortText: { color: c.muted, fontSize: 13, fontWeight: '600' },
    sortTextActive: { color: c.onAccent },
    listContent: { padding: 12, paddingBottom: 40 },
    card: {
      backgroundColor: c.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border,
      padding: 16,
      marginVertical: 6,
    },
    cardTop: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 30, marginRight: 12 },
    cardHead: { flex: 1 },
    weekday: { color: c.accent, fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
    date: { color: c.text, fontSize: 17, fontWeight: '700' },
    moodTag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
    moodTagText: { fontSize: 12, fontWeight: '700' },
    comment: { color: c.text, fontSize: 14, lineHeight: 20, marginTop: 12 },
    updated: { color: c.muted, fontSize: 12, marginTop: 12 },
    editLog: {
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: c.border,
    },
    editItem: { marginBottom: 12 },
    editHeader: { flexDirection: 'row', alignItems: 'center' },
    editEmoji: { fontSize: 16, marginRight: 6 },
    editMood: { color: c.text, fontSize: 13, fontWeight: '700', flex: 1 },
    editWhen: { color: c.muted, fontSize: 12 },
    editComment: { color: c.muted, fontSize: 13, lineHeight: 19, marginTop: 3 },
    editEmpty: { color: c.muted, fontSize: 12 },
    empty: {
      color: c.muted,
      textAlign: 'center',
      marginTop: 60,
      fontSize: 15,
      paddingHorizontal: 30,
      lineHeight: 22,
    },
  });
}
