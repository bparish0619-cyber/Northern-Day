# Architecture

Northern Day is an offline-first Expo and React Native application. Expo Router
owns navigation, Zustand stores own local state, and AsyncStorage persists user
data (with optional `expo-secure-store` for bring-your-own AI API keys and
OAuth tokens). There is no application backend.

## Main areas

| Path | Responsibility |
| --- | --- |
| `app/` | File-based routes (`focus`, `about`, `ai-settings`, `study-ai`, `insights`, `ambience`, `subjects`, `weather-settings`, `calendar-sync`, `planning`, `replan`, `evening`, `onboarding`, `task/[id]`) |
| `app/(tabs)/` | Today, Room (with integrated Tamagotchi HUD), Plan (incl. auto-expanded Week & 7-day Study scheduler), and Profile (incl. Updates checker) navigation |
| `components/` | Material Design 3 + Liquid Glass UI (`GlassSurface`, `Avatar`, `Icons`, `Room`, `RoomPet`, `VoiceMicButton`, `TabBar`, `ProgressRing`, `HeatmapGrid`, `MiniAmbienceBar`, `AppTourModal`, `TaskCard`, `Screen`, `BottomSheet`) |
| `assets/lottie/` | 60fps `200×200` Lottie JSON vector animations for the 5 realistic Room pets and softly glowing Mountain Cabin fireplace flame (~72 KB total) |
| `lib/store/` | Persisted Zustand stores (`tasks`, `settings`, `study`, `weather`, `pet`) + runtime `ambience` audio controller |
| `lib/study/` | Pure domain engines (`ai`, `focus`, `energy`, `scheduler`, `insights`, `quickCapture`, `persona`, `soundscapeWav`, `backup`) |
| `lib/` | Core types, parsing, calendar sync (`calendar`, `ics`), weather (`weather`), secure key vault (`secureKeys`), notifications, in-app updater (`updater`), `useKeyboardInset` (edge-to-edge Android keyboard handling) |
| `theme/` | Warm Sepia light & Velvet Dark tokens, M3 roles, liquid glass optics, calm timing durations, `ThemeProvider` |

## Key Integrations

- **Living Rooms & Front-Facing Emotional Pets (`components/Room.tsx` + `components/RoomPet.tsx` + `lib/store/pet.ts`)**: 4 layered SVG rooms (`cabin`,
  `loft`, `greenhouse`, `library`) with wall/floor gradients, light beams, glass sheen, and contact shadows driven by the real clock, task completion,
  and live weather conditions, paired with a softly glowing Lottie fireplace flame and 5 front-facing 60fps Lottie companions (`puppy`, `kitty`,
  `bunny`, `chicken`, `raven`) making eye contact with grounded emotional choreography driven by live `hunger`/`happiness`/`energy` stats,
  sleep `Zzz`, 3-particle care bursts, and 4 compact circular Liquid Glass icon buttons tucked at the bottom-right corner.
- **Multi-provider AI (`lib/study/ai.ts`)**: direct client-side HTTPS calls to
  OpenAI, Google Gemini, Anthropic Claude, xAI Grok, and Meta Muse with
  step-by-step key guides and direct links.
- **Offline Ambience (`lib/study/soundscapeWav.ts` + `lib/store/ambience.ts`)**:
  pure TypeScript synthesis of 8 seamless stereo PCM WAV soundscapes cached to
  device storage and looped with `expo-audio`, plus local device audio files.
- **Calendar Sync (`lib/calendar.ts` + `lib/ics.ts`)**: guided 3-step device &
  iOS EventKit calendar selection/export, cross-platform `.ics` / `webcal://`
  feeds, and optional Google Calendar REST API PKCE OAuth.
- **Local Weather (`lib/weather.ts`)**: foreground GPS (`expo-location`) or
  manual city search via Open-Meteo with granular Imperial/Metric units for
  temperature, wind speed, and rain/precipitation totals.

## Builds & Releases

Android ARM64 release APKs are built automatically via
[`.github/workflows/android-release.yml`](../.github/workflows/android-release.yml)
using `npx expo prebuild --platform android` and `./gradlew assembleRelease`
signed with the repository's shared Northbrand keystore (passwords passed via Gradle
environment variables for safe special-character handling), then published
directly to GitHub Releases with SHA-256 checksums for seamless in-place
updates.
