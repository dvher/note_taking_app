import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { MOODS, MOOD_BY_KEY } from '../constants/moods';
import { getNotesChronological } from '../db/database';
import { weekdayLabels, dayOfWeekIndex, parseISODate } from '../utils/dates';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';

const SCREEN_W = Dimensions.get('window').width;
const CHART_W = SCREEN_W - 32;

// '#rrggbb' -> '92, 200, 194' for chart-kit's rgba color callbacks.
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function makeChartConfig(c) {
  const accentRgb = hexToRgb(c.accent);
  return {
    backgroundGradientFrom: c.card,
    backgroundGradientTo: c.card,
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(${accentRgb}, ${opacity})`,
    labelColor: () => c.muted,
    barPercentage: 0.6,
    propsForBackgroundLines: { stroke: c.border },
    propsForDots: { r: '4', strokeWidth: '2', stroke: c.accent },
  };
}

function computeStats(notes) {
  const total = notes.length;
  if (total === 0) return { total: 0 };

  const sumScore = notes.reduce((s, n) => s + n.score, 0);
  const avgScore = sumScore / total;

  // Count per emotion (in MOODS order).
  const counts = {};
  MOODS.forEach((m) => (counts[m.key] = 0));
  notes.forEach((n) => {
    counts[n.emotion] = (counts[n.emotion] || 0) + 1;
  });

  // Most common emotion.
  let topKey = MOODS[0].key;
  MOODS.forEach((m) => {
    if (counts[m.key] > counts[topKey]) topKey = m.key;
  });

  // Average score per weekday (Sun..Sat).
  const daySum = Array(7).fill(0);
  const dayCount = Array(7).fill(0);
  notes.forEach((n) => {
    const idx = dayOfWeekIndex(n.date);
    daySum[idx] += n.score;
    dayCount[idx] += 1;
  });
  const dayAvg = daySum.map((s, i) => (dayCount[i] ? s / dayCount[i] : 0));

  // Current streak: consecutive days up to and including the most recent note.
  const dates = new Set(notes.map((n) => n.date));
  let streak = 0;
  const cursor = parseISODate(notes[notes.length - 1].date);
  while (dates.has(isoOf(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { total, avgScore, counts, topKey, dayAvg, dayCount, streak };
}

function isoOf(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function StatsScreen() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const chartConfig = useMemo(() => makeChartConfig(colors), [colors]);
  const [stats, setStats] = useState({ total: 0 });
  const [notes, setNotes] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const data = await getNotesChronological();
        setNotes(data);
        setStats(computeStats(data));
      })();
    }, [])
  );

  if (stats.total === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>{t('stats.empty')}</Text>
      </View>
    );
  }

  // Mood distribution bar chart.
  const distData = {
    labels: MOODS.map((m) => m.emoji),
    datasets: [{ data: MOODS.map((m) => stats.counts[m.key]) }],
  };

  // Score trend (cap to most recent 14 entries to keep labels readable).
  const recent = notes.slice(-14);
  const trendData = {
    labels: recent.map((n) => {
      const d = parseISODate(n.date);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    }),
    datasets: [{ data: recent.map((n) => n.score) }],
  };

  // Average mood by weekday.
  const weekdayData = {
    labels: weekdayLabels(lang),
    datasets: [{ data: stats.dayAvg.map((v) => Number(v.toFixed(2))) }],
  };

  const topMood = MOOD_BY_KEY[stats.topKey];

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      <View style={styles.cardsRow}>
        <StatCard styles={styles} value={stats.total} label={t('stats.entries')} />
        <StatCard styles={styles} value={stats.avgScore.toFixed(1)} label={t('stats.avgMood')} />
      </View>
      <View style={styles.cardsRow}>
        <StatCard styles={styles} value={`${stats.streak} 🔥`} label={t('stats.streak')} />
        <StatCard
          styles={styles}
          value={`${topMood.emoji}`}
          label={t('stats.mostCommon', { mood: t(`mood.${stats.topKey}`) })}
        />
      </View>

      <Text style={styles.sectionTitle}>{t('stats.distribution')}</Text>
      <BarChart
        data={distData}
        width={CHART_W}
        height={220}
        chartConfig={chartConfig}
        fromZero
        showValuesOnTopOfBars
        style={styles.chart}
      />

      <Text style={styles.sectionTitle}>{t('stats.overTime')}</Text>
      <LineChart
        data={trendData}
        width={CHART_W}
        height={220}
        chartConfig={chartConfig}
        fromZero
        segments={5}
        style={styles.chart}
        verticalLabelRotation={recent.length > 8 ? 60 : 0}
      />

      <Text style={styles.sectionTitle}>{t('stats.byWeekday')}</Text>
      <BarChart
        data={weekdayData}
        width={CHART_W}
        height={220}
        chartConfig={chartConfig}
        fromZero
        showValuesOnTopOfBars
        style={styles.chart}
      />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function StatCard({ value, label, styles }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: c.bg },
    content: { padding: 16 },
    cardsRow: { flexDirection: 'row', marginBottom: 12 },
    statCard: {
      flex: 1,
      backgroundColor: c.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border,
      padding: 18,
      marginHorizontal: 4,
      alignItems: 'center',
    },
    statValue: { color: c.text, fontSize: 26, fontWeight: '800' },
    statLabel: { color: c.muted, fontSize: 12, marginTop: 6, textAlign: 'center' },
    sectionTitle: {
      color: c.text,
      fontSize: 16,
      fontWeight: '700',
      marginTop: 20,
      marginBottom: 10,
    },
    chart: { borderRadius: 16 },
    emptyWrap: {
      flex: 1,
      backgroundColor: c.bg,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 30,
    },
    emptyText: { color: c.muted, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  });
}
