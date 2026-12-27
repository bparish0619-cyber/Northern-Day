# Changelog

All notable changes to Northern Day are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases use
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-26

### Added
- **Mountain Cabin & Selectable Room Themes**:
  - Redesigned the default room into a cozy **Mountain Cabin** featuring warm timber walls, panoramic window with snow-capped alpine peaks and pine ridge, stone hearth with crackling fire glow, mantel lantern, and steaming mug.
  - Added 3 distinct alternative rooms: **Skyline Loft**, **Botanical Nook**, and **Quiet Study**.
  - Added an interactive live-preview **Choose your room** switcher directly on the **Room** screen, in **Profile → Appearance**, and during onboarding.
- **Profile Avatars & Photo Upload**:
  - Added 8 curated vector SVG avatars (*Cabin*, *Peaks*, *Pine*, *Dawn*, *Dusk*, *Hearth*, *North*, *Botanic*) plus custom gallery photo upload via `expo-image-picker`, shown on **Profile** and the **Today** header.
- **Expanded Weather Units (Imperial / Metric)**:
  - Added quick **Imperial** (`°F`, `mph`, `in`) and **Metric** (`°C`, `km/h`, `mm`) presets plus individual selectors for Temperature (`°F` / `°C`), Wind speed (`mph` / `km/h` / `m/s` / `knots`), and Rain & precipitation totals (`in` / `mm`).
  - Fetches real current rain and 5-day precipitation sums from Open-Meteo and displays them in the selected units.
- **Guided AI API Key Setup & Hyperlinks**:
  - Added step-by-step "How to get your key" cards with direct tappable hyperlinks opening the API key console and model docs for OpenAI, Google Gemini, Anthropic Claude, xAI Grok, and Meta Muse.
- **Guided 3-Step Calendar Sync Selector**:
  - Device calendars now auto-load when permission is granted, present clear checkbox toggles with *Select all* and *Reset (all)* actions, and save explicitly via **Save selection & sync** with unsaved-change indicators and status confirmation.

### Changed
- **Plan Week View Auto-Shows Events**: all 7 upcoming days now render expanded by default with per-day **Hide / Show** toggles and a top **Hide all / Show all** control.
- **Calm Non-Springy Motion**: removed all spring/bounce animations across `Button`, `TabBar`, `BottomSheet`, `TaskCard`, `Toast`, `AppTourModal`, and `Room`, replacing them with subtle cubic/opacity timing transitions.
- **Removed legacy branding references** across UI copy, code comments, storage keys, README, changelog, and architecture docs so the app is consistently **Northern Day**.
- **Version bumped** to `2.1.0` (`versionCode` 5).

### Fixed
- **Dark Mode Pill & Text Contrast**: replaced dark-on-sage text (`#161C15` on `#87B084`) with rich pine fills (`#4C744A`) and crisp bright cream text (`#F7F3EA`), added `blueText`/`onBlue` tokens, and verified readable contrast on all selected pills, tabs, buttons, chips, and toast banners in dark mode.
- **Brain Dump Keyboard Avoidance**: wrapped `Screen` in `KeyboardAvoidingView` and added automatic smooth scroll-to-end when focusing the **Brain dump** input on **Today** so the keyboard no longer covers it.

## [2.0.0] - 2026-12-26

### Added
- Focus Room upgrades: 25m / 60m / custom (1–480m) presets, open-ended Flowtime mode with gentle break suggestions, timestamp-based recovery checkpoints across restarts, auto-restart option, Resume Points, and distraction brain dump capture.
- Energy Match & Rescue Step recommendations on Today for High / Medium / Low energy levels.
- Offline Ambience & My Music: 8 locally synthesized stereo WAV soundscapes looped via `expo-audio`, floating Liquid Glass mini-player bar, and local device audio file playback.
- Subjects, Exams & Topics management with color-coded badges and countdowns.
- Deterministic 7-day auto-scheduler in Plan → Study respecting locked/fixed blocks, breaks, and daily focus capacity caps.
- Daily habits strip, quick-capture NL date/time parser with AM/PM clarification, guided spotlight tour, and versioned JSON backup/restore (excluding API keys).
- Multi-provider AI Agent supporting OpenAI, Google Gemini, Anthropic Claude, xAI Grok, and Meta Muse (BYOK, optional `expo-secure-store`, personas, Translator mode).
- iOS EventKit / Android device calendars, iCloud/Google `.ics` / `webcal://` feeds, and optional Google Calendar PKCE OAuth.
- Live GPS or manual city weather via Open-Meteo driving the room window sky.
- Material Design 3 + Liquid Glass design system with warm sepia light mode and deep velvet dark mode.
- Automated GitHub Actions workflow for signed ARM64 Android APK releases.

## [1.1.0] - 2026-07-22

- Added explicit rescheduling sheet, embedded timeline on Today, in-place task editor, expandable Week view, reversible demo data, read-only device calendar import, and R8-minified ARM64 builds.

## [1.0.0] - 2026-07-19

- Initial offline-first Expo release with guided onboarding, natural-language task capture, Today dashboard, focus timer, repair flow, evening reflection, Plan tab, illustrated room, local notifications, and tablet layout.

[2.1.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bparish0619-cyber/Northern-Day/releases/tag/v1.0.0
