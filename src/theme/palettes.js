// Three selectable themes. Every palette exposes the same keys so screens can be
// styled purely from the active theme. `mode` drives the status-bar text color.
export const THEMES = {
  dark: {
    mode: 'dark',
    icon: '🌙',
    bg: '#0b1020',
    card: '#161c2e',
    border: '#27304a',
    text: '#eef1f8',
    muted: '#8b93a7',
    accent: '#5cc8c2',
    onAccent: '#0b1020',
    tabInactive: '#5a6178',
  },
  light: {
    mode: 'light',
    icon: '☀️',
    bg: '#f4f6fb',
    card: '#ffffff',
    border: '#e3e8f0',
    text: '#1b2236',
    muted: '#667085',
    accent: '#2bb3ac',
    onAccent: '#ffffff',
    tabInactive: '#98a2b3',
  },
  pastel: {
    mode: 'light',
    icon: '🌸',
    bg: '#fff0f6',
    card: '#ffffff',
    border: '#ffd9e8',
    text: '#6b4a5b',
    muted: '#b78aa0',
    accent: '#f48fb1',
    onAccent: '#ffffff',
    tabInactive: '#e0aec6',
  },
};

// Order shown in the settings screen.
export const THEME_KEYS = ['light', 'pastel', 'dark'];
