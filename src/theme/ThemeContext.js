import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES, THEME_KEYS } from './palettes';

const STORAGE_KEY = 'app.theme';

const ThemeContext = createContext(null);

// First-launch default: follow the device's light/dark preference.
function deviceDefaultTheme() {
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      setThemeKey(stored && THEMES[stored] ? stored : deviceDefaultTheme());
      setLoaded(true);
    })();
  }, []);

  const setTheme = useCallback(async (next) => {
    if (!THEMES[next]) return;
    setThemeKey(next);
    await AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  if (!loaded) return null;

  const colors = THEMES[themeKey];

  return (
    <ThemeContext.Provider value={{ themeKey, setTheme, colors, themeKeys: THEME_KEYS }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
