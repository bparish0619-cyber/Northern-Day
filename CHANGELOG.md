# Changelog

All notable changes to Northern Day are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases use
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-26

### Added
- **Folded StudyFlow features** from [`Msrfr4/StudyFlow`](https://github.com/Msrfr4/StudyFlow):
  - **Focus Room upgrades**: 25m / 60m / custom (1–480m) presets, open-ended **Flowtime** mode with gentle break suggestions, timestamp-based recovery checkpoints across restarts, auto-restart option, **Resume Points** ("where I left off"), and in-session distraction brain dump capture.
  - **Energy Match & Rescue Step**: deterministic, explainable task recommendations for High / Medium / Low energy levels plus gentle tiny recovery steps that leave your schedule untouched.
  - **Offline Ambience & My Music**: pure TypeScript stereo WAV synthesizer powering 8 offline soundscapes (*Rain on glass*, *Quiet ocean*, *Forest dusk*, *Soft keys*, *Gentle piano*, *Fireplace*, *Slow wind*, *Quiet night*), animated Liquid Glass mini-player bar with equalizer visualizer, volume controls, and local device audio playback via `expo-document-picker`.
  - **Subjects, Exams & Topics**: color-coded subjects, upcoming exam countdowns, and preparation topic checklists.
  - **7-Day Auto-Scheduler** in Plan → Study: deterministic proposal engine respecting locked/fixed blocks, breaks, and daily focus capacity caps, always requiring user approval before scheduling.
  - **Habits & Quick Brain Dump Inbox**: daily habit pills on Today and quick-capture NL date/time parsing with AM/PM clarification.
  - **Insights & Rhythm**: 7-day bar chart, 12-week SVG activity heatmap, subject balance bars, peak focus window & trend insights, exam countdowns, and **Planned Rest / Exception** markers.
  - **Guided Spotlight Tour**: first-run walkthrough replayable anytime from Profile.
  - **Versioned JSON Backup & Restore**: export and restore the complete local workspace (tasks, routines, subjects, exams, sessions, habits, brain dump, markers, preferences — excluding API keys).
- **Multi-provider AI Agent settings & chat**:
  - Choose between **OpenAI** (`gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.3-astra`), **Google Gemini** (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-helium`, `gemini-4-neon`, `gemini-4-carbon`), **Anthropic Claude** (`claude-haiku-5-5`, `claude-sonnet-5-6`, `claude-opus-5-6`), **xAI Grok** (`grok-4.7`), or **Meta Muse** (`muse-ember-1.1`, `muse-spark-1.3`, `muse-spark-1.1`, `muse-wonder-1.0`), plus custom model IDs.
  - Bring-your-own-key vault (memory-only by default, optional `expo-secure-store`), built-in calm personas, custom Persona JSON import, Translator mode, safe Markdown-lite rendering, and key redaction.
- **iOS & Google Calendar Sync**:
  - iOS EventKit & Android device calendar picker with selective sync, 7/14-day windows, and optional two-way task export.
  - Cross-platform iCloud / Google `.ics` & `webcal://` feed subscriptions with zero OAuth setup.
  - Direct Google Calendar REST API integration via PKCE OAuth 2.0 (`expo-auth-session`).
- **Local Weather (GPS or Manual)**:
  - Open-Meteo integration (no API key required) supporting foreground GPS lookup (`expo-location`) with reverse geocoding and manual city search.
  - °F / °C toggle, current conditions, 5-day forecast, and honest error banners.
  - Live weather conditions drive the Room window sky (clear, clouds, fog, rain, snow, storm, moon & stars).
- **Android APK Release Workflow**:
  - Added `.github/workflows/android-release.yml` to build signed ARM64 APKs via Expo Prebuild + Gradle and publish directly to GitHub Releases with SHA-256 checksums.

### Changed
- **Rebranded** app name, package ID (`com.northernday.app`, `versionCode` 4), URL scheme (`northernday`), splash colors, README, and UI copy to **Northern Day**.
- **Warm Sepia Light Mode & Deep Velvet Dark Mode**: replaced bright white light-mode surfaces with warm parchment tones (`#F2E8D5`, `#EAE0CA`, `#E1D4B8`, `#F6EFE0`) and refined dark mode to velvet dusk slate (`#16141B`, `#211E29`, `#2A2634`).
- **Material Design 3 & Liquid Glass UI**:
  - Added `GlassSurface` (`expo-blur` + specular sheen gradient + hairline rim highlights) on the floating capsule TabBar, utility pills, BottomSheets, MiniAmbienceBar, and studio cards with high-contrast solid fallbacks.
  - Upgraded `Button`, `TaskCard`, `Card`, `ProgressRing`, `Room`, `controls`, and `Toast` with M3 tonal hierarchy, 48dp touch targets, vector SVG icon system (`Icons.tsx`), animated checkbox bounce, breathing Room & Focus ring auras, and smooth spring transitions.
- Updated `TaskCard` to display subject tags, lock badges, calendar source icons, and Focus resume points.

### Fixed
- Preserved backward compatibility with existing `tinyday-data` and `tinyday-settings` AsyncStorage keys during upgrade.

## [1.1.0] - 2026-07-22

- Replaced the one-tap “move to tomorrow” task action with an explicit rescheduling sheet that requires a valid date and future time.
- Completed tasks whose scheduled slot has passed now explain that they must be rescheduled before becoming active again, instead of offering a misleading “Mark not done” action.
- Replaced the font-dependent time-picker close glyph with a centered, touch-friendly vector close button.
- Embedded the complete daily timeline—including finished tasks—directly on Today, replacing the separate timeline, reminder, and evening check-in shortcut row.
- Added an in-place task editor to task details so active tasks can be renamed and their schedule, duration, priority, reminder, flexibility, and notes can be updated without breaking focus state.
- Simplified Today to the room overview and timeline, moved compact Now/Next actions into Room, placed progress/replan after the timeline, and reordered navigation to Today, Room, Plan, Profile.

### Added
- Explicit calendar-date and time pickers in New Task, allowing tasks to be scheduled on any day while retaining natural-language suggestions.
- Reminder and flexibility controls remain directly visible in New Task.
- Custom reminder lead times in New Task.
- Expandable Week days in Plan with full task controls.
- Reversible demo tasks, routines, and day history from Profile.
- Optional, read-only device calendar connection with duplicate protection.
- GitHub Actions validation for TypeScript and Expo project health.

### Changed
- Android release builds exclude emulator-only x86 binaries and enable R8 minification plus resource shrinking.
- Font loading references only the five faces actually used by the UI.

## [1.0.0] - 2026-07-19

- Initial offline-first Expo release with guided onboarding, natural-language task capture, Today dashboard, focus timer, repair flow, evening reflection, Plan tab, illustrated Room, local notifications, and tablet layout.

[2.0.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bparish0619-cyber/Northern-Day/releases/tag/v1.0.0
