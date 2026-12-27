# Northern Day

A cozy, offline-first daily planner and calm study companion. Your day, made manageable.

[![CI](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml)
[![Android Release](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-5E7F5B.svg)](LICENSE)
[![Expo](https://img.shields.io/badge/Expo-SDK%2057-000020.svg)](https://expo.dev/)

**Northern Day v2.0.0** unifies the warm daily planning philosophy of **Tiny Day** with the focus, scheduling, ambience, insights, and optional AI capabilities of **[StudyFlow](https://github.com/Msrfr4/StudyFlow)** — redesigned with **Material Design 3**, **Liquid Glass** optical depth, **warm sepia light mode**, and **deep velvet dark mode**.

Core planning, focus, soundscapes, subjects, insights, and backups live locally on your device with no account required and zero analytics.

## What's Inside

### Daily Planning & Living Weather Room
- **Living Weather Room** — a richly layered SVG scene driven by the real clock, task completion, room theme (`cozy`, `plant`, `minimal`), and live **local weather** via **GPS** or **manual city search** (Open-Meteo, no API key required). The window sky reacts to sun, clouds, fog, rain, snow, storms, moon, and stars.
- **Morning brain-dump & timeline** — plain-language parsing builds a gentle daily schedule protecting meals, fixed blocks, and free slots.
- **Quick Brain Dump inbox** — capture stray thoughts anytime (even inside Focus mode) with natural-language date/time parsing and AM/PM clarification.
- **Repair my day & Evening wrap** — guilt-free replanning protects `▲ Must` and locked appointments; evening check-in logs mood and lets you triage leftovers explicitly.
- **Plan tab** — Tomorrow, expandable 7-day Week view, Backlog, Routines, and StudyFlow's **Study** tab with a **deterministic 7-day auto-scheduler** that respects daily caps, breaks, and locked blocks and always waits for your approval.

### Folded StudyFlow Features
- **Focus Room with Timestamp Recovery** — 25m, 60m, custom (1–480m), and open-ended **Flowtime** mode with gentle break suggestions, pulsing breathing ring aura, crash/restart recovery checkpoints, auto-restart option, **Resume Points** ("where I left off"), and distraction brain-dump capture.
- **Energy Match & Rescue Step** — pick High, Medium, or Low energy for deterministic, explainable task recommendations plus one-tap tiny recovery steps.
- **Offline Ambience & My Music** — 8 locally synthesized stereo WAV soundscapes (*Rain on glass*, *Quiet ocean*, *Forest dusk*, *Soft keys*, *Gentle piano*, *Fireplace*, *Slow wind*, *Quiet night*) with zero streaming, plus **My Music** to play your own device audio files offline.
- **Subjects, Exams & Topics** — manage color-coded subjects, upcoming exam countdowns, and preparation topic checklists that feed into the 7-day scheduler.
- **Insights & Rhythm** — 7-day focus bar chart, **12-week SVG activity heatmap**, subject balance bars, plain-language focus window/trend insights, and **Planned Rest / Exception** markers to preserve streak continuity honestly without guilt.
- **Guided Spotlight Tour** — step-by-step first-run tour (replayable anytime from Profile).
- **Versioned JSON Backup & Restore** — export and restore tasks, routines, subjects, exams, sessions, habits, brain dump, markers, and preferences locally (API keys are never exported).

### Multi-Provider AI Agent (Optional, BYOK)
Choose your preferred AI provider in **Profile → AI Agent**:
- **OpenAI** (`gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.3-astra`, or custom model ID)
- **Google Gemini** (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-helium`, `gemini-4-neon`, `gemini-4-carbon`, or custom)
- **Anthropic Claude** (`claude-haiku-5-5`, `claude-sonnet-5-6`, `claude-opus-5-6`, or custom)
- **xAI Grok** (`grok-4.7`, or custom)
- **Meta Muse** (`muse-ember-1.1`, `muse-spark-1.3`, `muse-spark-1.1`, `muse-wonder-1.0`, or custom)

Includes **Study & Plan Chat**, **Translator** mode, safe React-native Markdown rendering, built-in calm personas + **custom Persona JSON import**, and key redaction. API keys stay in memory by default or opt into `expo-secure-store` (encrypted Android Keystore / iOS Keychain) — never written to AsyncStorage or backups.

### iOS & Google Calendar Sync
Open **Profile → Calendar Sync** to connect:
- **iOS EventKit & Android Device Calendar** — selective calendar picker, 7/14-day window, and optional two-way export back to your device calendar.
- **iCloud / Google `.ics` / `webcal://` Feed Subscriptions** — paste an Apple iCloud public share URL or Google Calendar secret iCal address to sync seamlessly across platforms with zero OAuth setup.
- **Direct Google Calendar REST API** — optional PKCE OAuth 2.0 flow using your own Google Cloud OAuth Client ID.

### Local Weather (GPS or Manual)
Open **Profile → Local Weather** (or tap the weather pill on Today):
- **GPS** foreground location lookup via `expo-location` with reverse geocoding.
- **Manual** city search via Open-Meteo Geocoding API.
- **°F / °C** toggle, current conditions, feels-like/humidity/wind, and 5-day forecast.
- Honest error banners when offline or permission is denied — never fabricates location or weather data.

## Design System: Material Design 3 + Liquid Glass

- **Typography**: Quicksand (display/headings) + Karla (UI/body)
- **Light Mode (Warm Sepia Paper — never bright white)**: bg `#F2E8D5`, surface `#EAE0CA`, surfaceAlt `#E1D4B8`, elevated `#F6EFE0`, espresso ink `#2E241C`, botanical sage `#5E7F5B`, slate blue `#4F6F92`, sienna terracotta `#B55B3A`, antique gold `#B17B26`
- **Dark Mode (Velvet Dusk Slate)**: bg `#16141B`, surface `#211E29`, surfaceAlt `#2A2634`, elevated `#312C3D`, warm ink `#F2EBE0`, soft sage `#87B084`, sky slate `#8EB2DA`, warm terra `#E08C68`
- **Liquid Glass**: `expo-blur` + directional specular highlight gradients + hairline rim borders across the floating capsule tab bar, weather/AI pills, bottom sheets, mini ambience bar, and feature cards — with automatic high-contrast solid fallbacks.
- **Accessibility & Motion**: 48dp touch targets, semantic priority glyphs (`▲`, `●`, `○`), spring micro-interactions via Reanimated, and full Reduce Motion & High Contrast toggles.

## Install the Android APK

Download the latest APK directly to your Android phone from the
[**GitHub Releases page**](https://github.com/bparish0619-cyber/Northern-Day/releases/latest):

1. Tap the `.apk` asset under **Assets** (`NorthernDay-v2.0.0-arm64.apk`).
2. When Android prompts, allow installing unknown apps for your browser or file manager.
3. Confirm **Install** and open **Northern Day**.

Current release: **v2.0.0** (`versionCode` 4, `com.northernday.app`), ARM64 (`arm64-v8a`), Android 7.0 (API 24) and newer.

## Run Locally

```bash
npm install
npx expo start        # press a for Android, i for iOS, w for web
npm run typecheck     # tsc --noEmit
```

## Build the Android APK

Automated CI releases are built via [`.github/workflows/android-release.yml`](.github/workflows/android-release.yml) using Expo Prebuild + Gradle (`assembleRelease`) and published directly to GitHub Releases with SHA-256 checksums.

To build locally with Android SDK + JDK 17/21 + NDK:

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

## Privacy

- Core planning, focus logs, subjects, habits, soundscapes, and backups are stored **locally** on your device.
- Weather requests go directly from your device to Open-Meteo only when you enable GPS or manual weather.
- AI prompts go directly from your device to the provider you choose (**OpenAI**, **Gemini**, **Claude**, **Grok**, or **Meta Muse**) using your own API key.
- Calendar feeds and OAuth talk directly to your device/chosen calendar providers.

## Credits & License

Northern Day is released under the [MIT License](LICENSE). Built with gratitude upon the MIT-licensed foundations of **Tiny Day** (`royalpinto007/Tiny-Day`) and **[StudyFlow](https://github.com/Msrfr4/StudyFlow)** (`Msrfr4/StudyFlow`). Release history is documented in [CHANGELOG.md](CHANGELOG.md).
