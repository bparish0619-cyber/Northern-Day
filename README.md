# Northern Day

A cozy, offline-first daily planner and calm focus companion. Your day, made manageable.

[![CI](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/ci.yml)
[![Android Release](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml/badge.svg)](https://github.com/bparish0619-cyber/Northern-Day/actions/workflows/android-release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-587855.svg)](LICENSE)
[![Expo](https://img.shields.io/badge/Expo-SDK%2057-000020.svg)](https://expo.dev/)

**Northern Day v2.8.0** is a calm, offline-first Android/iOS planner built with **Material Design 3**, **Liquid Glass** optical depth, **warm sepia light mode**, and **high-contrast velvet dark mode**.

Core planning, focus sessions, ambient soundscapes, room pets, subjects, insights, and backups stay locally on your device — no account required, zero analytics, and **AI is strictly optional and opt-in**.

## Features

### Living Mountain Cabin, Rooms & Alive Companion Pets
- **4 deeply illustrated room themes** with wall/floor gradients, angled daylight/moonlight floor beams, window glass sheen, distant atmospheric layers, contact shadows, and subtle vignettes — switchable directly on the **Room** tab (and in **Profile → Appearance & Room** & Onboarding):
  - **Mountain Cabin** *(default)* — warm timber planks, linen curtains, panoramic window overlooking layered snow-capped peaks & pines, mortared river-stone chimney with mantel clock & garland, firewood basket, steaming mug, and a **softly glowing looping Lottie hearth flame**.
  - **Skyline Loft** — tall arched steel-mullion window with lit dusk/night towers, brick accent wall, floating shelf with trailing pothos, framed art, mid-century desk, and brass lamp.
  - **Botanical Nook** — vaulted glass conservatory, misty garden hills, terracotta tiles, hanging macramé fern, and layered potted greenery.
  - **Quiet Study** — walnut bookcases with gold-banded spines, arched gable window, writing desk, glowing green-shade banker’s lamp, and Persian-style rug.
- **5 front-facing 60fps Lottie companion pets** (`lottie-react-native`, crafted with LottieFiles `motion-design-skill`) — **Puppy**, **Kitty**, **Bunny**, **Chicken**, and **Black Raven** — featuring **organic autonomous micro-behaviors** (curious double head tilts, happy stretch-hops with music notes, weather-aware thought bubbles matching rain/snow/sun/storms, sleepy yawns, and hungry cues), **tangible animated action props** (a ceramic food bowl pops in during **Feed**, a bouncing yarn ball arcs during **Play**, a warm rose-gold aura blooms during **Pet**, and a soft cushion glows during **Nap**), **species-specific floating reaction whispers**, and **Bond Level perks** (Warm Cabin Aura at Lv.2, Floating Star Crest at Lv.3, Golden Heart Halo at Lv.4).
- **Clear Icon HUD & Interactive Companion Sheet**: top-left tappable badge shows your pet's custom name, level, live mood, and clear icon meters (**Fullness**, **Happiness**, **Rest** — no cryptic letters). Tap the badge to open the **Companion Sheet** to rename your pet, inspect exact percentages, see live mood & weather notes, track your care streak & Bond XP perks, or care directly. Four compact circular Liquid Glass icon buttons (**Feed**, **Pet**, **Play**, **Nap / Wake**) stay tucked cleanly at the bottom-right corner.
- The window sky and room previews (including **Local Weather** and **Appearance**) react live to the real clock and **local weather** while always keeping your companion visible on the rug.

### Calm Daily Planning, Voice Capture & Scheduling
- **Voice capture in Brain Dump & Plan My Day** — tap the mic to dictate thoughts or whole days using on-device speech recognition (`expo-speech-recognition`), then sort locally offline or tap **Sort with AI** / **AI** to turn spoken text into structured tasks with durations, categories, and priorities.
- **Morning brain-dump & timeline** — plain-language parsing builds a gentle schedule protecting meals, fixed blocks, and free slots.
- **Quick Brain Dump inbox** — keyboard-safe capture across both legacy `adjustResize` and Android 15/16+ edge-to-edge devices (auto-hides the floating tab bar while typing so inputs never get cut off), with NL date/time parsing and AM/PM clarification.
- **Repair my day & Evening wrap** — guilt-free replanning protects `▲ Must` and locked appointments; evening wrap logs mood and triages leftovers explicitly.
- **Plan tab** — Tomorrow, **Week view (auto-showing all 7 days by default with per-day Hide/Show and Hide all / Show all toggles)**, Backlog, Routines, and a **Study** tab with a **deterministic 7-day auto-scheduler** that respects daily caps, breaks, and locked blocks and always waits for approval.

### Deep Focus, Soundscapes, Collapsible Settings & In-App Updates
- **Collapsible Settings Menus**: Profile, Calendar Sync, Local Weather, Appearance, Planning & Focus, and Data & Privacy are organized into clean collapsible accordion menus with live summary subtitles so settings stay compact and scannable.
- **Focus Room with Timestamp Recovery** — 25m, 60m, custom (1–480m), and open-ended **Flowtime** mode with gentle break suggestions, breathing aura ring, recovery checkpoints across restarts, auto-restart option, **Resume Points** ("where I left off"), and distraction brain-dump capture.
- **Energy Match & Rescue Step** — deterministic, explainable task recommendations for High, Medium, or Low energy plus tiny recovery steps.
- **Offline Ambience & My Music** — 8 locally synthesized stereo WAV soundscapes (*Rain on glass*, *Quiet ocean*, *Forest dusk*, *Soft keys*, *Gentle piano*, *Fireplace*, *Slow wind*, *Quiet night*) with zero streaming, plus **My Music** for local device audio files.
- **Subjects, Exams & Topics** — color-coded subjects, upcoming exam countdowns, and prep topic checklists.
- **Insights & Rhythm** — 7-day focus bar chart, **12-week SVG activity heatmap**, subject balance bars, peak focus window insights, and **Planned Rest / Exception** markers.
- **Profile Avatars** — choose from 8 layered enamel/glass medallion avatars (with gradients, glows, shadows, and specular sheen) or **upload any photo** from your device gallery.
- **About & Privacy Policy (`Profile → About & Privacy Policy`)** — clearly states that AI is optional and opt-in (never required), details local storage, permissions, and key security.
- **Check & Install Updates (`Profile → Updates`)** — checks GitHub Releases for newer APKs, displays download progress, and launches the Android package installer directly inside the app (with browser fallback).
- **Versioned JSON Backup & Restore** — export and restore your complete local workspace (API keys excluded).

### Simplified Multi-Provider AI Agent (Optional, Opt-In, BYOK)
AI is completely optional and never required to use Northern Day. If you opt in, configure your preferred provider in **Profile → AI Agent** with compact provider pills, a direct **Get key ↗** link, model chips, and collapsible *How to get a key* and *Advanced* sections:
- **OpenAI** (`gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.3-astra`, or custom model ID)
- **Google Gemini** (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-helium`, `gemini-4-neon`, `gemini-4-carbon`, or custom)
- **Anthropic Claude** (`claude-haiku-5-5`, `claude-sonnet-5-6`, `claude-opus-5-6`, or custom)
- **xAI Grok** (`grok-4.7`, or custom)
- **Meta Muse** (`muse-ember-1.1`, `muse-spark-1.3`, `muse-spark-1.1`, `muse-wonder-1.0`, or custom)

Includes **Plan & Study Chat**, **Translator** mode, **AI voice-to-task sorting**, safe Markdown rendering, built-in calm styles + custom JSON import, key redaction, and session-only or `expo-secure-store` key storage.

### Guided iOS & Google Calendar Sync (with Auto-Sync)
Open **Profile → Calendar Sync** for automatic background-safe calendar syncing and collapsible source menus:
- **Auto-Sync**: automatically refreshes selected device calendars, enabled `.ics` feeds, and connected Google Calendar on app open, foreground resume, and your chosen interval (**On open / 15m / 30m / 1h / 3h**) without ever interrupting you with permission popups.
- **Guided device selector**: load device calendars, tap checkboxes for the exact iOS/iCloud or Android calendars you want, and save & sync with live confirmation.
- Also supports cross-platform **iCloud / Google `.ics` & `webcal://` feeds** and optional direct **Google Calendar PKCE OAuth**.

### Local Weather (GPS or Manual) with Full Unit Choices
Open **Profile → Local Weather** (or tap the weather pill on Today):
- **GPS** foreground location or **Manual** city search via Open-Meteo (no API key required).
- **Quick presets**: Imperial (`°F`, `mph`, `in`) or Metric (`°C`, `km/h`, `mm`).
- **Granular units**: Temperature (`°F` / `°C`), Wind speed (`mph` / `km/h` / `m/s` / `knots`), and Rain & precipitation totals (`in` / `mm`).
- Honest error alerts when offline or permission is denied — never fabricates data.

## Design System: Material Design 3 + Liquid Glass

- **New Alpine Dawn App Icon**: full-bleed twilight-to-dawn mountain peaks, pine ridge, glowing cabin window, sun halo arc, and North Star, plus rounded splash/logo emblem and Android 13+ monochrome themed icon.
- **Typography**: Quicksand (display/headings) + Karla (UI/body)
- **Sepia Light Mode**: warm parchment `#F2E8D5`, surface `#EAE0CA`, elevated `#F6EFE0`, espresso ink `#2E241C`, pine sage `#587855`, alpine slate `#4A6B8E`, terracotta `#B55B3A`.
- **Velvet Dark Mode**: deep slate `#16141B`, surface `#211E29`, elevated `#332E3F`, warm ink `#F4EEE4`, high-contrast custom M3 toggles (`#5DA059` ON with checkmark vs `#231F2C` outlined OFF), and rich pine `#4C744A` pills with crisp cream text `#F7F3EA`.
- **Liquid Glass & Calm Motion**: `expo-blur` + directional specular highlight gradients on the floating capsule tab bar, utility pills, bottom sheets, mini ambience bar, room pet HUD, and cards — paired with calm, non-springy cubic/sinusoidal transitions.

## Install the Android APK

Download the latest APK directly to your Android phone from the
[**GitHub Releases page**](https://github.com/bparish0619-cyber/Northern-Day/releases/latest) (or update in-app from **Profile → Updates**):

1. Tap `NorthernDay-v2.8.0-arm64.apk` under **Assets**.
2. Allow installing unknown apps for your browser or file manager when prompted.
3. Confirm **Install** and open **Northern Day**.

Current release: **v2.8.0** (`versionCode` 14, `com.northernday.app`), ARM64 (`arm64-v8a`), Android 7.0 (API 24) and newer.

## Run Locally

```bash
npm install
npx expo start        # press a for Android, i for iOS, w for web
npm run typecheck     # tsc --noEmit
```

## Build the Android APK

Automated releases are built via [`.github/workflows/android-release.yml`](.github/workflows/android-release.yml) using Expo Prebuild + Gradle (`assembleRelease`), signed with the repository's shared Northbrand keystore for seamless in-place updates, and published directly to GitHub Releases with SHA-256 checksums.

## License

Northern Day is released under the [MIT License](LICENSE). Release history is documented in [CHANGELOG.md](CHANGELOG.md).
