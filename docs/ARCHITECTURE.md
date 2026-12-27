# Architecture

Northern Day is an offline-first Expo and React Native application combining the
calm daily planner core of Tiny Day with the focus, scheduling, ambience,
insights, and optional AI capabilities of StudyFlow. Expo Router owns
navigation, Zustand stores own local state, and AsyncStorage persists user data
(with optional `expo-secure-store` for bring-your-own AI API keys and OAuth
tokens). There is no application backend.

## Main areas

| Path | Responsibility |
| --- | --- |
| `app/` | File-based routes (`focus`, `ai-settings`, `study-ai`, `insights`, `ambience`, `subjects`, `weather-settings`, `calendar-sync`, `planning`, `replan`, `evening`, `onboarding`, `task/[id]`) |
| `app/(tabs)/` | Today, Room, Plan (incl. Study auto-scheduler), and Profile navigation |
| `components/` | Material Design 3 + Liquid Glass UI (`GlassSurface`, `Icons`, `Room`, `TabBar`, `ProgressRing`, `HeatmapGrid`, `MiniAmbienceBar`, `AppTourModal`, `TaskCard`) |
| `lib/store/` | Persisted Zustand stores (`tasks`, `settings`, `study`, `weather`) + runtime `ambience` audio controller |
| `lib/study/` | Pure StudyFlow engines (`ai`, `focus`, `energy`, `scheduler`, `insights`, `quickCapture`, `persona`, `soundscapeWav`, `backup`) |
| `lib/` | Core types, parsing, calendar sync (`calendar`, `ics`), weather (`weather`), secure key vault (`secureKeys`), notifications |
| `theme/` | Warm Sepia light & Velvet Dark tokens, M3 roles, liquid glass optics, motion springs, `ThemeProvider` |

## Key Integrations

- **Multi-provider AI (`lib/study/ai.ts`)**: direct client-side HTTPS calls to
  OpenAI, Google Gemini, Anthropic Claude, xAI Grok, and Meta Muse using the
  user's own API key (memory-only by default or opt-in `expo-secure-store`).
  Keys are never logged or exported in workspace backups.
- **Offline Ambience (`lib/study/soundscapeWav.ts` + `lib/store/ambience.ts`)**:
  pure TypeScript synthesis of 8 seamless stereo PCM WAV soundscapes cached to
  device storage and looped with `expo-audio`, alongside local device audio
  playback (*My Music*).
- **Calendar Sync (`lib/calendar.ts` + `lib/ics.ts`)**: iOS EventKit / Android
  device calendars (selective picker & optional two-way export), cross-platform
  iCloud/Google `.ics` / `webcal://` feed subscriptions, and optional Google
  Calendar REST API PKCE OAuth.
- **Local Weather (`lib/weather.ts`)**: foreground GPS (`expo-location`) or
  manual city search via Open-Meteo (zero API key required), driving live sky
  visuals in `components/Room.tsx` with honest error banners and zero mocking.

## Builds & Releases

Android ARM64 release APKs are built automatically via
[`.github/workflows/android-release.yml`](../.github/workflows/android-release.yml)
using `npx expo prebuild --platform android` and `./gradlew assembleRelease`,
then published directly to GitHub Releases with SHA-256 checksums.
