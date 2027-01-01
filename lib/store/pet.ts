// Calm, guilt-free Tamagotchi companion state persisted on-device.
// Stats drift gently downward over time with soft floors — pets never get sick or die.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PetType, todayISO, WeatherCondition } from '../types';

export type PetReaction = 'idle' | 'feed' | 'pet' | 'play' | 'sleep' | 'task';

export type PetMoodId = 'ecstatic' | 'cozy' | 'playful' | 'hungry' | 'sleepy' | 'napping' | 'curious';

export interface PetMood {
  id: PetMoodId;
  label: string;
  note: string;
  accent: string;
}

export interface PetBondProgress {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  ratio: number;
  perk: string;
  nextPerk: string | null;
}

export interface PetCareState {
  petName: string;
  hunger: number; // 0..100 (fullness)
  happiness: number; // 0..100 (happiness)
  energy: number; // 0..100 (rest)
  bondXp: number;
  sleeping: boolean;
  totalFeeds: number;
  totalPets: number;
  totalPlays: number;
  careStreakDays: number;
  lastCareDate: string | null;
  lastUpdatedAt: number;
  lastAction: PetReaction;
  lastActionAt: number;
  setPetName: (name: string) => void;
  applyDecay: () => void;
  feed: () => void;
  pet: () => void;
  play: () => void;
  toggleSleep: () => void;
  rewardTaskDone: () => void;
}

const HOUR_MS = 3_600_000;
const XP_PER_LEVEL = 80;
const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));

function yesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function nextStreak(lastCareDate: string | null, currentStreak: number): { careStreakDays: number; lastCareDate: string } {
  const today = todayISO();
  if (lastCareDate === today) {
    return { careStreakDays: Math.max(1, currentStreak), lastCareDate: today };
  }
  if (lastCareDate === yesterdayISO()) {
    return { careStreakDays: Math.max(1, currentStreak + 1), lastCareDate: today };
  }
  return { careStreakDays: 1, lastCareDate: today };
}

function computeDecayed(s: Pick<PetCareState, 'hunger' | 'happiness' | 'energy' | 'sleeping' | 'lastUpdatedAt'>) {
  const now = Date.now();
  const elapsedHours = Math.max(0, (now - s.lastUpdatedAt) / HOUR_MS);
  if (elapsedHours < 0.05) {
    return { hunger: s.hunger, happiness: s.happiness, energy: s.energy, lastUpdatedAt: s.lastUpdatedAt };
  }
  const hunger = Math.max(25, Math.round(s.hunger - elapsedHours * 2.6));
  const happiness = Math.max(30, Math.round(s.happiness - elapsedHours * 2.0));
  const energy = s.sleeping
    ? Math.min(100, Math.round(s.energy + elapsedHours * 14))
    : Math.max(25, Math.round(s.energy - elapsedHours * 1.8));
  return { hunger, happiness, energy, lastUpdatedAt: now };
}

export function petLevel(bondXp: number): number {
  return Math.floor(Math.max(0, bondXp) / XP_PER_LEVEL) + 1;
}

export function petBondTitle(bondXp: number): string {
  const lv = petLevel(bondXp);
  if (lv <= 1) return 'Cozy Friend';
  if (lv === 2) return 'Cabin Buddy';
  if (lv === 3) return 'Trusted Pal';
  if (lv === 4) return 'Hearth Keeper';
  return 'Kindred Spirit';
}

export function petBondProgress(bondXp: number): PetBondProgress {
  const safeXp = Math.max(0, Math.round(bondXp));
  const level = petLevel(safeXp);
  const currentXp = safeXp % XP_PER_LEVEL;
  const ratio = Math.min(1, currentXp / XP_PER_LEVEL);

  const perk =
    level >= 4
      ? 'Golden Heart Halo & Star Crest'
      : level === 3
        ? 'Floating Star Crest unlocked'
        : level === 2
          ? 'Warm Cabin Aura unlocked'
          : 'Tap your pet or complete tasks to bond';

  const nextPerk =
    level === 1
      ? 'Lv.2 unlocks Warm Cabin Aura'
      : level === 2
        ? 'Lv.3 unlocks Floating Star Crest'
        : level === 3
          ? 'Lv.4 unlocks Golden Heart Halo'
          : null;

  return {
    level,
    title: petBondTitle(safeXp),
    currentXp,
    nextLevelXp: XP_PER_LEVEL,
    ratio,
    perk,
    nextPerk,
  };
}

export function derivePetMood(opts: {
  hunger: number;
  happiness: number;
  energy: number;
  sleeping: boolean;
  completion?: number;
  weatherCondition?: WeatherCondition | null;
  hour?: number;
}): PetMood {
  const { hunger, happiness, energy, sleeping, completion = 0, weatherCondition = null, hour = new Date().getHours() } = opts;

  if (sleeping) {
    return {
      id: 'napping',
      label: 'Napping',
      note: 'Curled up on the rug recharging rest.',
      accent: '#82AED8',
    };
  }
  if (hunger < 38) {
    return {
      id: 'hungry',
      label: 'Peckish',
      note: 'Glancing at the treat bowl for a snack.',
      accent: '#E8B86A',
    };
  }
  if (energy < 34) {
    return {
      id: 'sleepy',
      label: 'Sleepy',
      note: 'Yawning softly — a short nap would feel great.',
      accent: '#8BA8C8',
    };
  }
  if (happiness >= 85 && hunger >= 68 && energy >= 60) {
    return {
      id: 'ecstatic',
      label: 'Overjoyed',
      note: completion >= 0.6 ? 'Cheering on your momentum today!' : 'Beaming with warmth and happy energy.',
      accent: '#E39270',
    };
  }
  if (weatherCondition === 'rain' || weatherCondition === 'snow' || weatherCondition === 'storm') {
    return {
      id: 'cozy',
      label: 'Cozy',
      note: weatherCondition === 'snow' ? 'Watching the snowflakes drift past the glass.' : 'Enjoying the sheltered warmth indoors.',
      accent: '#C99A5B',
    };
  }
  if (happiness >= 68 && energy >= 55) {
    return {
      id: 'playful',
      label: 'Playful',
      note: 'Ears perked and ready for a quick play break.',
      accent: '#7EA977',
    };
  }
  if (hour >= 21 || hour < 6) {
    return {
      id: 'cozy',
      label: 'Winding down',
      note: 'Settling into a calm evening rhythm with you.',
      accent: '#98A8C4',
    };
  }
  return {
    id: 'curious',
    label: 'Curious',
    note: 'Keeping quiet company while you move through your day.',
    accent: '#89A882',
  };
}

export function petReactionWhisper(pet: PetType, action: PetReaction, customName?: string): string {
  const who = customName?.trim();
  const prefix = who ? `${who}: ` : '';

  if (action === 'feed') {
    switch (pet) {
      case 'puppy': return `${prefix}Crunch crunch! ✦`;
      case 'kitty': return `${prefix}Happy nibbles ♥`;
      case 'bunny': return `${prefix}Sweet clover treat!`;
      case 'chicken': return `${prefix}Peck peck, yum!`;
      case 'raven': return `${prefix}Crunchy berry! ✦`;
    }
  }
  if (action === 'pet') {
    switch (pet) {
      case 'puppy': return `${prefix}Wags tail fast ♥`;
      case 'kitty': return `${prefix}Purrs softly ♥`;
      case 'bunny': return `${prefix}Nose wiggle ♥`;
      case 'chicken': return `${prefix}Cozy feather fluff ♥`;
      case 'raven': return `${prefix}Offers a shiny pebble ✦`;
    }
  }
  if (action === 'play') {
    switch (pet) {
      case 'puppy': return `${prefix}Playful bounce!`;
      case 'kitty': return `${prefix}Pounced the yarn!`;
      case 'bunny': return `${prefix}Happy rug binky!`;
      case 'chicken': return `${prefix}Joyful wing hop!`;
      case 'raven': return `${prefix}Clever hop-spin ✦`;
    }
  }
  if (action === 'task') {
    switch (pet) {
      case 'puppy': return `${prefix}Proud of you! ✦`;
      case 'kitty': return `${prefix}Warm slow blink ♥`;
      case 'bunny': return `${prefix}Cheering hop! ✦`;
      case 'chicken': return `${prefix}Happy cluck! ✦`;
      case 'raven': return `${prefix}Well done! ✦`;
    }
  }
  if (action === 'sleep') {
    return `${prefix}Sweet dreams…`;
  }
  return '';
}

export function petWeatherNote(pet: PetType, weatherCondition?: WeatherCondition | null): string {
  if (!weatherCondition) return 'Relaxing on the rug beside you.';
  switch (weatherCondition) {
    case 'rain':
      return pet === 'raven' ? 'Listening to raindrops tap the window.' : 'Glad to be dry and cozy inside with you.';
    case 'snow':
      return 'Watching soft snow gather outside the pane.';
    case 'storm':
      return 'Staying extra close while the storm passes.';
    case 'fog':
      return 'Peering curiously into the morning mist.';
    case 'clear':
      return 'Basking in a warm patch of light on the rug.';
    default:
      return 'Enjoying the calm mountain light indoors.';
  }
}

export const usePet = create<PetCareState>()(
  persist(
    (set, get) => ({
      petName: '',
      hunger: 82,
      happiness: 86,
      energy: 88,
      bondXp: 0,
      sleeping: false,
      totalFeeds: 0,
      totalPets: 0,
      totalPlays: 0,
      careStreakDays: 1,
      lastCareDate: null,
      lastUpdatedAt: Date.now(),
      lastAction: 'idle',
      lastActionAt: 0,

      setPetName: (name: string) => {
        set({ petName: name.slice(0, 22) });
      },

      applyDecay: () => {
        const next = computeDecayed(get());
        set(next);
      },

      feed: () => {
        const cur = get();
        const base = computeDecayed(cur);
        const streak = nextStreak(cur.lastCareDate, cur.careStreakDays);
        set({
          ...base,
          ...streak,
          hunger: clamp(base.hunger + 24),
          happiness: clamp(base.happiness + 8),
          energy: clamp(base.energy + 6),
          sleeping: false,
          bondXp: cur.bondXp + 10,
          totalFeeds: (cur.totalFeeds ?? 0) + 1,
          lastAction: 'feed',
          lastActionAt: Date.now(),
        });
      },

      pet: () => {
        const cur = get();
        const base = computeDecayed(cur);
        const streak = nextStreak(cur.lastCareDate, cur.careStreakDays);
        set({
          ...base,
          ...streak,
          happiness: clamp(base.happiness + 18),
          bondXp: cur.bondXp + 8,
          totalPets: (cur.totalPets ?? 0) + 1,
          lastAction: 'pet',
          lastActionAt: Date.now(),
        });
      },

      play: () => {
        const cur = get();
        const base = computeDecayed(cur);
        const streak = nextStreak(cur.lastCareDate, cur.careStreakDays);
        set({
          ...base,
          ...streak,
          happiness: clamp(base.happiness + 24),
          energy: clamp(base.energy - 10, 20, 100),
          hunger: clamp(base.hunger - 6, 20, 100),
          sleeping: false,
          bondXp: cur.bondXp + 15,
          totalPlays: (cur.totalPlays ?? 0) + 1,
          lastAction: 'play',
          lastActionAt: Date.now(),
        });
      },

      toggleSleep: () => {
        const cur = get();
        const base = computeDecayed(cur);
        const nextSleeping = !cur.sleeping;
        set({
          ...base,
          sleeping: nextSleeping,
          energy: nextSleeping ? base.energy : clamp(base.energy + 12),
          lastAction: nextSleeping ? 'sleep' : 'idle',
          lastActionAt: Date.now(),
        });
      },

      rewardTaskDone: () => {
        const cur = get();
        const base = computeDecayed(cur);
        const streak = nextStreak(cur.lastCareDate, cur.careStreakDays);
        set({
          ...base,
          ...streak,
          happiness: clamp(base.happiness + 10),
          bondXp: cur.bondXp + 12,
          lastAction: 'task',
          lastActionAt: Date.now(),
        });
      },
    }),
    {
      name: 'northernday-pet',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
