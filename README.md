# Daily Mood Diary

This project is mostly vibe coded and meant for personal use. If you want to install
or modify it, feel free to do so — but **not** for profit or any commercial purpose.
It's released under the [CC BY-NC 4.0](LICENSE) license (see [License](#license)
below). This project will be available on the Play Store shortly, free and ad-free,
in case anyone may want to use it.

A Letterboxd-style daily journal built with **React Native + Expo**. Each day you
pick one of five emotions, write a note, and the app tracks **when** every change
was made. A history view lists past days (with the day of the week) and a
statistics view charts your mood over time. Everything is stored locally in
**SQLite**. The UI is available in **English and Spanish**.

---

## Requirements

- **Node.js** 24.x LTS recommended (developed/tested on 24.16.0; any ≥ 20.19.4 works)
- **npm** (comes with Node)
- The free **Expo Go** app on your phone — [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)
- Your phone and computer on the **same Wi‑Fi network**

> No Android Studio / Xcode required — you run the app inside Expo Go.

---

## Install

From the project folder:

```bash
npm install
```

This installs all dependencies listed in `package.json` (Expo, React Navigation,
expo-sqlite, charts, localization, etc.).

---

## Run

Start the development server:

```bash
npm start
```

(equivalently `npx expo start`). Metro bundler starts and shows a **QR code** in
the terminal.

Then on your phone:

1. Open **Expo Go**.
2. **Android:** tap *Scan QR code* and scan the code in the terminal.
   **iOS:** scan the QR code with the built‑in Camera app and tap the banner.
3. The app downloads the JS bundle and launches. Saving a file on your computer
   live‑reloads the app automatically.

### If the QR code doesn't connect

Your phone and PC must be reachable on the network. If they're on different
subnets or a guest Wi‑Fi blocks the connection, use a tunnel instead:

```bash
npx expo start --tunnel
```

You can also type the connection URL manually in Expo Go
(*Enter URL manually*), e.g. `exp://<your-computer-ip>:8081`.

### Clearing the cache

If you see stale code or odd bundler errors after adding dependencies:

```bash
npx expo start -c
```

### Other targets

```bash
npm run android   # open on a connected Android device/emulator (needs Android SDK)
npm run ios        # open in iOS simulator (macOS only)
npm run web        # preview in a browser
```

---

## Using the app

The app has three tabs along the bottom:

| Tab | What it does |
|-----|--------------|
| 📝 **Today** | Shows today's weekday and date. Pick one of five moods (😢 Sad · 😠 Angry · 😐 Neutral · 😌 Calm · 😄 Happy), write a note, and save. You can update it any time during the day — first‑saved and last‑updated times are shown, along with a log of each change made today. |
| 📚 **History** | Every past entry as a card with the **day of the week**, date, mood, note, and last‑update time. Sort by Newest / Oldest / Best mood / Worst mood (your choice is remembered). Tap a card to see its full change history. |
| 📊 **Statistics** | Summary cards (total entries, average mood, day streak, most common mood) plus charts: mood distribution, mood score over time, and average mood by day of week. |

**Settings:** tap the **⚙️** button in the top‑right header to open Settings, where
you can change:

- **Theme** — Light, Pastel (soft cute colors), or Dark. On first launch the app
  follows your device's light/dark preference; your manual choice is remembered.
- **Language** — English or Spanish. On first launch it follows your device
  language; your choice is remembered afterwards. Your own note text is never
  translated.

---

## How data is stored

A local SQLite database (`diary.db`, via `expo-sqlite`) with two tables:

- **`notes`** — one row per day (`date` is unique), holding the `emotion`,
  a numeric `score` (1–5), the `comment`, and `created_at` / `updated_at`
  timestamps.
- **`note_edits`** — one row appended on **every** save, so the exact time of
  each change is permanently recorded. This is what powers the change logs in the
  Today and History screens.

Each named emotion maps to a 1–5 score (Sad → Happy) so the statistics screen can
average and chart your moods.

The database lives in the app's sandbox on the device. Uninstalling Expo Go (or
the standalone app) clears it.

---

## Project structure

```
App.js                      App entry: DB init + stack/tab navigation + settings button
src/
  theme/
    palettes.js             Light / Pastel / Dark color palettes
    ThemeContext.js         Theme provider, device-default detection, persistence
  constants/moods.js        The five emotions (key, emoji, score, color)
  utils/dates.js            Local YYYY-MM-DD handling, localized weekday/date formatting
  db/database.js            SQLite schema + all queries (save, fetch, sort, edit history)
  i18n/
    translations.js         All UI strings for English + Spanish
    I18nContext.js          Language provider, persistence, t() helper
  screens/
    DiaryScreen.js          "Today" tab
    HistoryScreen.js        "History" tab
    StatsScreen.js          "Statistics" tab
    SettingsScreen.js       Theme + language settings (pushed from the ⚙️ button)
```

---

## Tech stack

- [Expo](https://docs.expo.dev/) (SDK 56) + React Native
- [React Navigation](https://reactnavigation.org/) — bottom tabs
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) — local database
- [react-native-chart-kit](https://github.com/indiespirit/react-native-chart-kit) + react-native-svg — charts
- [expo-localization](https://docs.expo.dev/versions/latest/sdk/localization/) — device language detection
- [@react-native-async-storage/async-storage](https://react-native-async-storage.github.io/async-storage/) — sort & language preferences

---

## License

Licensed under the **Creative Commons Attribution-NonCommercial 4.0 International
License (CC BY-NC 4.0)**. You may install, modify, and share this project and give
appropriate credit, but you may **not** use it for commercial purposes or profit.
See the [LICENSE](LICENSE) file, or
<https://creativecommons.org/licenses/by-nc/4.0/> for the full terms.
