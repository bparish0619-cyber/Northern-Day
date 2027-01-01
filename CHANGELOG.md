# Changelog

All notable changes to Northern Day are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases use
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.8.1] - 2027-01-01

### Fixed
- **Pet Glow & Aura Artifacts (`components/RoomPet.tsx`)**: replaced the flat hard-edged translucent circles behind pets (Bond Lv.2+ aura, Pet reaction aura, and Nap cushion) with true feathered SVG `RadialGradient` glows that fade smoothly to `0` opacity at the edges.
- **Giant Emoji Star on Room Thumbnails (`components/RoomPet.tsx`, `components/Room.tsx`)**: replaced the Android-rendered Unicode `✧` star with a crisp tiny vector SVG sparkle and gated Bond flair & autonomous thought bubbles strictly to the main interactive Room so **Choose your room** thumbnails and **Choose your pet** cards stay clean.
- **Truncated Pet Whisper Pill (`components/RoomPet.tsx`)**: widened the centered overlay wrapper above the pet so species reaction whispers (e.g., *"Offers a shiny pebble ✦"*, *"Clever hop-spin ✦"*) never clip with `...`.
- **Dark-Mode Selected Pet Card Contrast (`app/(tabs)/room.tsx`)**: improved text contrast on the selected pet card in dark mode.

### Changed
- **Version bumped** to `2.8.1` (`versionCode` 15).

## [2.8.0] - 2027-01-01

### Added
- **Collapsible Settings Menus (`components/CollapsibleSection.tsx`)**: reorganized **Profile**, **Calendar Sync**, **Local Weather**, **Appearance**, **Planning & Focus**, and **Data & Privacy** into clean collapsible accordion sections with live summary subtitles so settings no longer take up the whole screen.
- **Automatic Calendar Sync (`lib/calendar.ts`, `lib/store/settings.ts`, `app/_layout.tsx`)**: added configurable auto-sync (enabled by default, selectable interval: **On open / 15m / 30m / 1h / 3h**) that silently refreshes selected device calendars, enabled `.ics` feeds, and connected Google Calendar on app open, foreground resume, and periodic intervals while active — with a compact status card and **Sync now** button in **Calendar Sync**.
- **Interactive Companion Sheet (`components/PetCompanionSheet.tsx`)**: tap the top-left pet badge in the Room to open a full companion profile with editable **Companion Name**, live **Mood** & weather reflection, full-word meters (**Fullness**, **Happiness**, **Rest**) with exact percentages, **Bond Level & XP progress bar** with milestone unlocks, daily care streak, and quick care buttons.
- **Organic Pet Animations, Action Props & Bond Perks (`components/RoomPet.tsx`, `lib/store/pet.ts`)**:
  - Autonomous calm micro-behaviors on a natural timer: curious double head-tilts, spontaneous stretch-hops with music notes, weather-aware thought bubbles (`☀`, `☁`, `☂`, `❄`, `⚡`), sleepy yawns, and hungry cues.
  - Tangible animated props during interactions: ceramic **food bowl** pops in beside the pet on **Feed**, bouncing **yarn ball** arcs beside the pet on **Play**, warm **rose-gold aura** blooms on **Pet**, and a soft **cushion glow** settles beneath the pet on **Nap**.
  - Species-specific floating reaction whisper pills (e.g., *"Wags tail fast ♥"*, *"Purrs softly ♥"*, *"Happy rug binky!"*, *"Cozy feather fluff ♥"*, *"Offers a shiny pebble ✦"*).
  - Visible in-room Bond Level flair: Warm Cabin Aura (Lv.2), Floating Star Crest (Lv.3), and Golden Heart Halo (Lv.4).

### Changed
- **Clear Icon Meters Replacing `F / J / R`**: replaced the cryptic `F`, `J`, `R` letters in `components/Room.tsx` with clear colored icons (`bowl`, `heart`, `moon`) plus a chevron cue to open full labeled meters in the Companion Sheet.
- **Version bumped** to `2.8.0` (`versionCode` 14).

### Fixed
- **Weather Screen Not Showing Pets in the Room**: raised the Room preview height in `app/weather-settings.tsx` (and `app/appearance-settings.tsx`) and clamped `petTop` / `petSize` inside `components/Room.tsx` so pets are never clipped below the bottom edge of short Room previews.

## [2.7.2] - 2026-12-31

### Fixed
- **Lottie `ContentModelParser` Key Order (Cyclops Eyes / Frozen Ears & Wings / Stuck Blush)**: reordered every JSON object across all 6 Lottie assets (`assets/lottie/*.json`) so `"ty"` is the **first key** (verified via a strict single-pass `ContentModelParser` simulator with zero keys dropped). Previously `"ty": "tr"` sat at the end of transform objects, causing `lottie-android` 6.7.1's streaming `JsonReader` to silently discard `a`, `p`, `s`, `r`, and `o` — collapsing both eyes to `(0, 0)`, freezing ear/wing rotations, and locking cheek blush opacity at 100%.
- **Black Raven Dark-Mode Detail**: lifted the Raven's slate iris rings, bill ridge highlight, and crown sheen so its eyes and feather contours read clearly in dark mode.

### Changed
- **Version bumped** to `2.7.2` (`versionCode` 13).

## [2.7.1] - 2026-12-31

### Fixed
- **Lottie Shape Draw Order on Android (`lottie-android`)**: converted all 6 Lottie JSON files (`assets/lottie/pet-{puppy,kitty,bunny,chicken,raven}.json` and `cabin-flame.json`) to strict Bodymovin front-to-back order with every `(shape, paint)` pair isolated in its own `{"ty":"gr"}` sub-group (index `0` = topmost). Previously, the base head/body silhouette sat at index `0` and painted *on top of* the eyes, nose, whiskers, chest bib, beak, collar, blush, and paws on Android — making every pet appear to face backwards.
- **Mountain Cabin Night Window Contrast**: added distinct lit vs. shaded mountain faces (`components/Room.tsx`) so the snow caps sit visibly on moonlit peaks instead of blending into the night sky.
- **Dark-Mode Pet Picker Contrast**: added a soft translucent circular backdrop behind `RoomPet` inside the **Choose your pet** cards (`app/(tabs)/room.tsx`) so **Black Raven** stands out clearly in dark mode.

### Changed
- **Version bumped** to `2.7.1` (`versionCode` 12).

## [2.7.0] - 2026-12-31

### Changed
- **Front-Facing Expressive Lottie Pets**: redrew all 5 Room companions (`assets/lottie/pet-{puppy,kitty,bunny,chicken,raven}.json`, `200×200`, `300f` / 5s @ 60fps) facing warmly toward the user with both glossy eyes making eye contact, multi-phase curious head tilts, independent ear perks/wing flutters, natural double-blinks, rosy blushing smiles, and seamless coats/plumage.
- **Emotion-Driven Grounded Movement (No Sliding)**: removed horizontal `wanderX` rug sliding from `components/RoomPet.tsx` and wired live `hunger`, `happiness`, and `energy` from `components/Room.tsx` into distinct emotional states: joyful micro-bounces + faster Lottie speed when happy, slow relaxed sighs + `Zzz` when sleepy, longing tilts + subtle dot cue when hungry, affectionate nuzzles + 3 curved heart arcs on **Pet**, 3 rhythmic nibble dips + treat crumbs on **Feed**, and Disney anticipation-crouch arc hops + sparkles on **Play**.
- **Version bumped** to `2.7.0` (`versionCode` 11).

## [2.6.0] - 2026-12-31

### Changed
- **More Realistic Lottie Pets (Motion-Design Craft)**: rebuilt all 5 Room companions (`assets/lottie/pet-{puppy,kitty,bunny,chicken,raven}.json`, `200×200`) following LottieFiles `motion-design-skill` principles — naturalistic silhouettes, layered coat/plumage shading, glossy iris + dual-catchlight eyes, sculpted paws/talons, zero linear easing on spatial motion, 5–12 frame follow-through delays, and soft breathing ground shadows. Softened `cabin-flame.json` with concentric low-opacity glow rings.
- **Compact Icon-Only Pet Controls**: replaced the wide bottom labeled pet row in `components/Room.tsx` with 4 small `32×32` circular Liquid Glass icon buttons tucked neatly at the bottom-right corner (`Feed`, `Pet`, `Play`, `Nap / Wake`), slimmed the top-left status chip (`F / J / R` + accessibility summary), and grounded pets directly onto the center of each room's rug.
- **Richer Room Depth & Details**: upgraded all 4 rooms (`Mountain Cabin`, `Skyline Loft`, `Botanical Nook`, `Quiet Study`) with multi-stop wall/floor gradients, perspective plank/tile lines, angled daylight/moonlight floor beams, diagonal window glass sheen, distant atmospheric layers, linen curtains, mortared river-stone chimney + mantel clock & garland + firewood basket, lit night skyline windows, macramé fern, gold-banded library spines, contact shadows, and subtle vignette depth.
- **Layered Profile Avatars**: redesigned all 8 vector avatars in `components/Avatar.tsx` as enamel/glass medallions with multi-stop gradients, radial lighting glows, atmospheric silhouettes, soft shadows, crisp inner bevels, and top glass specular arcs.
- **Version bumped** to `2.6.0` (`versionCode` 10).

### Fixed
- **Android Keyboard Cutting Off Text Boxes**: added `lib/useKeyboardInset.ts` (`useAndroidKeyboardInset`) wired into `components/Screen.tsx`, `components/BottomSheet.tsx` (with `statusBarTranslucent`), and `app/study-ai.tsx` to lift focused inputs accurately on both legacy `adjustResize` and Android 15/16+ edge-to-edge windows without double-padding or white bars. Hid the floating `TabBar` (`components/TabBar.tsx`) while the Android keyboard is open so it never covers lower inputs like Brain dump, and tuned `TextField` padding (`includeFontPadding: false`).

## [2.5.0] - 2026-12-31

### Added
- **60fps Lottie Vector Animations (`lottie-react-native`)**:
  - Replaced hand-coded pet SVG layers with articulated Lottie `5.7.4` JSON vector rigs (`assets/lottie/pet-{puppy,kitty,bunny,chicken,raven}.json`, ~67 KB combined) featuring parent-child joints, eye blinks, wagging/swaying tails, ear twitches, pecking/wing flutters, and breathing while keeping calm Reanimated rug wandering, sleep `Zzz`, and care reaction bursts.
  - Added an animated Mountain Cabin hearth flame (`assets/lottie/cabin-flame.json`, ~7 KB) with a warm halo, swaying flames, and rising embers mounted inside the fireplace firebox (respects `Reduce motion` and pauses cleanly on mini previews).

### Changed
- **Shared Northbrand Keystore Signing**: built on the merged standing-keystore signing workflow (PRs #1 and #2) that requires the shared Northbrand keystore and reads signing credentials from Gradle environment variables so APKs update in place seamlessly.
- **Version bumped** to `2.5.0` (`versionCode` 9).

## [2.4.0] - 2026-12-26

### Fixed
- **Selected Pill & Active Tab Highlights on Android**: removed `android_ripple={{ borderless: true }}` and `elevation` from `SegmentedControl` (`components/controls.tsx`) and `TabBar` (`components/TabBar.tsx`), which had masked the selected background fill on Android in both Sepia Light and Velvet Dark modes. Active segments and tabs now render unmistakable solid fills and crisp borders.

### Changed
- **Individual Liquid Glass Pet Buttons**: split the single pet care capsule bar inside the **Room** graphic into 4 individual floating Liquid Glass pill buttons (**Feed**, **Pet**, **Play**, **Nap / Wake**).
- **Onboarding Picks Room & Pet Up Front**: moved Room selection near the start of onboarding (right after name) and added a dedicated live **Choose your pet** step featuring all 5 animated companions inside your selected room.
- **Compact Settings Layout**: reorganized everything below **Connected features** on the **Profile** tab into matching compact `NavRow` items (**Appearance & Room**, **Planning & Focus**, **Data & Privacy**, **About & Privacy Policy**, and **Check for updates**) backed by focused sub-screens (`app/appearance-settings.tsx`, `app/planning-settings.tsx`, `app/data-settings.tsx`) and a collapsible profile editor.
- **Version bumped** to `2.4.0` (`versionCode` 8).

## [2.3.0] - 2026-12-26

### Added
- **In-Room Tamagotchi Pet System**:
  - New persisted, guilt-free `lib/store/pet.ts` store with `Full`, `Joy`, `Rest`, bond XP/levels, sleeping state, and automatic bonus boosts when completing real-world tasks.
  - Built directly inside the **Room** illustration (`components/Room.tsx`): translucent top-left status HUD (`Lv.X`, mini colored bars), tappable pet on the rug, and sleek bottom Liquid Glass dock (**Feed**, **Pet**, **Play**, **Nap / Wake**).
- **Expanded Pet Animations**:
  - Upgraded `components/RoomPet.tsx` with automatic eye-blinking, gentle horizontal rug wandering, cozy sleeping `Zzz` drift, and interactive care reaction bursts (floating hearts, treats, sparkles).
- **About & Privacy Policy Page (`app/about.tsx`)**:
  - Accessible via **Profile → Data & Privacy → About & Privacy Policy**.
  - Prominently clarifies that **AI is strictly optional and opt-in — never required to use the app**, plus clear privacy sections for local storage, permissions, external connections, API keys, and data deletion.
- **In-App Check & Install Updates**:
  - New `lib/updater.ts` (using `expo-file-system/legacy` + `expo-intent-launcher`) and **Updates** card at the bottom of **Profile** that checks GitHub Releases, shows version/size/notes + download progress bar, and launches the Android APK installer directly (with browser fallback).
- **Redesigned App Icon**:
  - Full-bleed alpine twilight-to-dawn mountain peaks, pine ridge, glowing cabin window, sun halo, and North Star across `icon.png`, Android adaptive foreground/background, Android 13+ monochrome icon, `splash-icon.png`, `logo-mark.png`, and `favicon.png`.

### Fixed
- **Dark Mode Toggle Contrast**: replaced the low-contrast native `Switch` with a custom Material Design 3 `Toggle` (`components/controls.tsx`) featuring a bright pine-green ON track (`#5DA059`) + white thumb with checkmark vs. an outlined dark muted OFF track (`#231F2C`) + smaller slate thumb, plus stronger selected borders on `SegmentedControl`.

### Changed
- **Version bumped** to `2.3.0` (`versionCode` 7) with `REQUEST_INSTALL_PACKAGES` permission for Android in-app APK updates.

## [2.2.0] - 2026-12-26

### Added
- **Animated Room Pets (`puppy`, `kitty`, `bunny`, `chicken`, `raven`)**:
  - New `components/RoomPet.tsx` with 5 charming vector companions featuring calm, continuous sinusoidal animations (puppy wag, kitty tail sway, bunny ear twitch & soft hop, chicken head bob, black raven wing flutter) anchored accurately onto every room's rug and respecting `Reduce motion`.
  - Added live **Choose your pet** horizontal picker in **Room** and **Room pet** selector chips in **Profile → Appearance**.
- **Voice Capture & AI Deciphering**:
  - Integrated `expo-speech-recognition` (`components/VoiceMicButton.tsx`) in both **Today → Brain dump** and **Plan my day** (continuous dictation mode) with graceful permission handling.
  - Added `decipherVoiceToTasks` in `lib/study/ai.ts` so users can tap **AI** on any Brain Dump note or **Sort with AI** in Plan My Day to turn messy spoken transcripts into structured tasks (with duration, priority, category, and optional time).

### Changed
- **Simplified AI Agent Page**: streamlined `app/ai-settings.tsx` with compact horizontal provider pills, inline **Get key ↗** hyperlink on the API key card, concise model chips, and collapsible *How to get a key* and *Advanced (custom model & style)* sections.
- **Uniform Placeholders & Navigation**: replaced verbose/example-heavy placeholders across Today, Plan My Day, Quick Add, Plan, Subjects, Focus, Weather, Calendar Sync, Evening, and AI Chat with short generic prompts that do not truncate; unified Back buttons with `Icon name="chevronLeft"`.
- **Version bumped** to `2.2.0` (`versionCode` 6).

### Fixed
- **White Bar Above Keyboard on Android**: removed duplicate `KeyboardAvoidingView` `behavior="height"` + `keyboardVerticalOffset={12}` on Android (where `softwareKeyboardLayoutMode: "resize"` already resizes the window), synced the native root window background dynamically via `expo-system-ui`, and updated Android fallback background color to `#16141B`.
- **Cut-Off Input Placeholder**: shortened the Brain Dump input placeholder to `"Write a thought…"` and tightened `TextField` horizontal padding so it fits cleanly beside the voice mic and Save buttons.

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

[2.7.2]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.7.1...v2.7.2
[2.7.1]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/bparish0619-cyber/Northern-Day/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bparish0619-cyber/Northern-Day/releases/tag/v1.0.0
