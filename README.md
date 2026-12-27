# Northern Day

A cozy, offline-first daily planner and calm focus companion. Your day, made manageable.

[![CI](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml)
[![Android Release](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-587855.svg)](LICENSE)
[![Expo](https://img.shields.io/badge/Expo-SDK%2057-000020.svg)](https://expo.dev/)

**Northern Day v2.1.0** is a calm, offline-first Android/iOS planner built with **Material Design 3**, **Liquid Glass** optical depth, **warm sepia light mode**, and **high-contrast velvet dark mode**.

Core planning, focus sessions, ambient soundscapes, subjects, insights, and backups stay locally on your device — no account required and zero analytics.

## Features

### Living Mountain Cabin & Selectable Rooms
- **4 illustrated room themes** switchable directly on the **Room** tab (and in **Profile → Appearance** & Onboarding):
  - **Mountain Cabin** *(default)* — warm timber cabin, panoramic window overlooking snow-capped alpine peaks and pines, stone fireplace hearth, mantel lantern, and steaming mug.
  - **Skyline Loft** — tall arched window, city silhouette, modern desk, and brass lamp.
  - **Botanical Nook** — sunlit glass conservatory with hanging ferns and potted greenery.
  - **Quiet Study** — floor-to-ceiling bookshelves, gable window, and warm banker’s lamp.
- The window sky reacts live to the real clock and **local weather** (clear sun/moon, stars, clouds, fog, rain, snow, thunderstorms).

### Calm Daily Planning & Scheduling
- **Morning brain-dump & timeline** — plain-language parsing builds a gentle schedule protecting meals, fixed blocks, and free slots.
- **Quick Brain Dump inbox** — keyboard-safe capture right on Today (auto-scrolls smoothly above the keyboard) and inside Focus mode, with NL date/time parsing and AM/PM clarification.
- **Repair my day & Evening wrap** — guilt-free replanning protects `▲ Must` and locked appointments; evening wrap logs mood and triages leftovers explicitly.
- **Plan tab** — Tomorrow, **Week view (auto-showing all 7 days by default with per-day Hide/Show and Hide all / Show all toggles)**, Backlog, Routines, and a **Study** tab with a **deterministic 7-day auto-scheduler** that respects daily caps, breaks, and locked blocks and always waits for approval.

### Deep Focus, Soundscapes & Insights
- **Focus Room with Timestamp Recovery** — 25m, 60m, custom (1–480m), and open-ended **Flowtime** mode with gentle break suggestions, breathing aura ring, recovery checkpoints across restarts, auto-restart option, **Resume Points** ("where I left off"), and distraction brain-dump capture.
- **Energy Match & Rescue Step** — deterministic, explainable task recommendations for High, Medium, or Low energy plus tiny recovery steps.
- **Offline Ambience & My Music** — 8 locally synthesized stereo WAV soundscapes (*Rain on glass*, *Quiet ocean*, *Forest dusk*, *Soft keys*, *Gentle piano*, *Fireplace*, *Slow wind*, *Quiet night*) with zero streaming, plus **My Music** for local device audio files.
- **Subjects, Exams & Topics** — color-coded subjects, upcoming exam countdowns, and prep topic checklists.
- **Insights & Rhythm** — 7-day focus bar chart, **12-week SVG activity heatmap**, subject balance bars, peak focus window insights, and **Planned Rest / Exception** markers.
- **Profile Avatars** — choose from 8 illustrated Northern Day emblems (*Cabin*, *Peaks*, *Pine*, *Dawn*, *Dusk*, *Hearth*, *North*, *Botanic*) or **upload any photo** from your device gallery.
- **Versioned JSON Backup & Restore** — export and restore your complete local workspace (API keys excluded).

### Multi-Provider AI Agent (Optional, BYOK)
Configure your preferred AI agent in **Profile → AI Agent** with **step-by-step instructions and direct clickable links to create each API key**:
- **OpenAI** (`gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.3-astra`, or custom model ID)
- **Google Gemini** (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-helium`, `gemini-4-neon`, `gemini-4-carbon`, or custom)
- **Anthropic Claude** (`claude-haiku-5-5`, `claude-sonnet-5-6`, `claude-opus-5-6`, or custom)
- **xAI Grok** (`grok-4.7`, or custom)
- **Meta Muse** (`muse-ember-1.1`, `muse-spark-1.3`, `muse-spark-1.1`, `muse-wonder-1.0`, or custom)

Includes **Plan & Study Chat**, **Translator** mode, safe Markdown rendering, built-in calm personas + custom Persona JSON import, key redaction, and session-only or `expo-secure-store` key storage.

### Guided iOS & Google Calendar Sync
Open **Profile → Calendar Sync** for a guided 3-step selector:
1. **Load device calendars** (auto-loads when already granted).
2. **Tap checkboxes** next to the exact iOS/iCloud or Android calendars you want (with *Select all* and *Reset* shortcuts).
3. **Save selection & sync** with confirmation of saved choices and event counts.

Also supports cross-platform **iCloud / Google `.ics` & `webcal://` feeds** and optional direct **Google Calendar PKCE OAuth**.

### Local Weather (GPS or Manual) with Full Unit Choices
Open **Profile → Local Weather** (or tap the weather pill on Today):
- **GPS** foreground location or **Manual** city search via Open-Meteo (no API key required).
- **Quick presets**: Imperial (`°F`, `mph`, `in`) or Metric (`°C`, `km/h`, `mm`).
- **Granular units**: Temperature (`°F` / `°C`), Wind speed (`mph` / `km/h` / `m/s` / `knots`), and Rain & precipitation totals (`in` / `mm`).
- Honest error alerts when offline or permission is denied — never fabricates data.

## Design System: Material Design 3 + Liquid Glass

- **Typography**: Quicksand (display/headings) + Karla (UI/body)
- **Sepia Light Mode**: warm parchment `#F2E8D5`, surface `#EAE0CA`, elevated `#F6EFE0`, espresso ink `#2E241C`, pine sage `#587855`, alpine slate `#4A6B8E`, terracotta `#B55B3A`.
- **Velvet Dark Mode**: deep slate `#16141B`, surface `#211E29`, elevated `#332E3F`, warm ink `#F4EEE4`, rich pine `#4C744A` with crisp cream text `#F7F3EA` on every selected pill and button.
- **Liquid Glass & Calm Motion**: `expo-blur` + directional specular highlight gradients on the floating capsule tab bar, utility pills, bottom sheets, mini ambience bar, and cards — paired with calm, non-springy cubic fade/slide transitions and high-contrast fallbacks.

## Install the Android APK

Download the latest APK directly to your Android phone from the
[**GitHub Releases page**](https://github.com/bparish0619-cyber/Northern-Day/releases/latest):

1. Tap `NorthernDay-v2.1.0-arm64.apk` under **Assets**.
2. Allow installing unknown apps for your browser or file manager when prompted.
3. Confirm **Install** and open **Northern Day**.

Current release: **v2.1.0** (`versionCode` 5, `com.northernday.app`), ARM64 (`arm64-v8a`), Android 7.0 (API 24) and newer.

## Run Locally

```bash
npm install
npx expo start        # press a for Android, i for iOS, w for web
npm run typecheck     # tsc --noEmit
```

## Build the Android APK

Automated releases are built via [`.github/workflows/android-release.yml`](.github/workflows/android-release.yml) using Expo Prebuild + Gradle (`assembleRelease`) and published directly to GitHub Releases with SHA-256 checksums.

## License

Northern Day is released under the [MIT License](LICENSE). Release history is documented in [CHANGELOG.md](CHANGELOG.md).
