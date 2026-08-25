import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { THEMES } from '../theme/palettes';
import { useI18n } from '../i18n/I18nContext';
import { LANGUAGES, LANGUAGE_NAMES } from '../i18n/translations';

export default function SettingsScreen() {
  const { colors, themeKey, setTheme, themeKeys } = useTheme();
  const { t, lang, setLang } = useI18n();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
      <Text style={styles.section}>{t('settings.theme')}</Text>
      <View style={styles.card}>
        {themeKeys.map((key, i) => (
          <OptionRow
            key={key}
            styles={styles}
            colors={colors}
            label={`${THEMES[key].icon}  ${t(`theme.${key}`)}`}
            active={themeKey === key}
            isLast={i === themeKeys.length - 1}
            onPress={() => setTheme(key)}
          />
        ))}
      </View>

      <Text style={styles.section}>{t('settings.language')}</Text>
      <View style={styles.card}>
        {LANGUAGES.map((code, i) => (
          <OptionRow
            key={code}
            styles={styles}
            colors={colors}
            label={LANGUAGE_NAMES[code]}
            active={lang === code}
            isLast={i === LANGUAGES.length - 1}
            onPress={() => setLang(code)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function OptionRow({ styles, colors, label, active, isLast, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.rowLabel, active && { color: colors.accent, fontWeight: '800' }]}>
        {label}
      </Text>
      {active && <Text style={styles.check}>✓</Text>}
    </TouchableOpacity>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: c.bg },
    content: { padding: 16 },
    section: {
      color: c.muted,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      marginTop: 16,
      marginBottom: 8,
      marginLeft: 4,
    },
    card: {
      backgroundColor: c.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.border,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 16,
      paddingHorizontal: 18,
    },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: c.border },
    rowLabel: { color: c.text, fontSize: 16, fontWeight: '600' },
    check: { color: c.accent, fontSize: 18, fontWeight: '900' },
  });
}
