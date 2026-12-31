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
| `components/` | Material Design 3 + Liquid Glass UI (`GlassSurface`, `Avatar`, `Icons`, `Room`, `RoomPet`, `VoiceMicButton`, `TabBar`, `ProgressRing`, `HeatmapGrid`, `MiniAmbienceBar`, `AppTourModal`, `TaskCard`) |
| `assets/lottie/` | 60fps Lottie JSON vector animations for the 5 Room pets and Mountain Cabin fireplace flame (~74 KB total) |
| `lib/store/` | Persisted Zustand stores (`tasks`, `settings`, `study`, `weather`, `pet`) + runtime `ambience` audio controller |
| `lib/study/` | Pure domain engines (`ai`, `focus`, `energy`, `scheduler`, `insights`, `quickCapture`, `persona`, `soundscapeWav`, `backup`) |
| `lib/` | Core types, parsing, calendar sync (`calendar`, `ics`), weather (`weather`), secure key vault (`secureKeys`), notifications, in-app updater (`updater`) |
| `theme/` | Warm Sepia light & Velvet Dark tokens, M3 roles, liquid glass optics, calm timing durations, `ThemeProvider` |

## Key Integrations

- **Living Rooms & Lottie Tamagotchi Pets (`components/Room.tsx` + `components/RoomPet.tsx` + `lib/store/pet.ts`)**: 4 selectable SVG rooms (`cabin`,
  `loft`, `greenhouse`, `library`) driven by the real clock, task completion,
  and live weather conditions, with a looping Lottie fireplace flame in the
  Mountain Cabin and 5 articulated 60fps Lottie companions (`puppy`, `kitty`,
  `bunny`, `chicken`, `raven`) layered with calm Reanimated rug wandering,
  sleep `Zzz`, and individual Liquid Glass Feed/Pet/Play/Nap buttons.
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
