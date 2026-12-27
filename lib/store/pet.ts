// Calm, guilt-free Tamagotchi companion state persisted on-device.
// Stats drift gently downward over time with soft floors — pets never get sick or die.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PetReaction = 'idle' | 'feed' | 'pet' | 'play' | 'sleep' | 'task';

export interface PetCareState {
  hunger: number; // 0..100 (fullness)
  happiness: number; // 0..100 (joy)
  energy: number; // 0..100 (rest)
  bondXp: number;
  sleeping: boolean;
  lastUpdatedAt: number;
  lastAction: PetReaction;
  lastActionAt: number;
  applyDecay: () => void;
  feed: () => void;
  pet: () => void;
  play: () => void;
  toggleSleep: () => void;
  rewardTaskDone: () => void;
}

const HOUR_MS = 3_600_000;
const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)));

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
  return Math.floor(Math.max(0, bondXp) / 80) + 1;
}

export function petBondTitle(bondXp: number): string {
  const lv = petLevel(bondXp);
  if (lv <= 1) return 'Cozy Friend';
  if (lv === 2) return 'Cabin Buddy';
  if (lv === 3) return 'Trusted Pal';
  if (lv === 4) return 'Hearth Keeper';
  return 'Kindred Spirit';
}

export const usePet = create<PetCareState>()(
  persist(
    (set, get) => ({
      hunger: 82,
      happiness: 86,
      energy: 88,
      bondXp: 0,
      sleeping: false,
      lastUpdatedAt: Date.now(),
      lastAction: 'idle',
      lastActionAt: 0,

      applyDecay: () => {
        const next = computeDecayed(get());
        set(next);
      },

      feed: () => {
        const base = computeDecayed(get());
        set({
          ...base,
          hunger: clamp(base.hunger + 24),
          happiness: clamp(base.happiness + 8),
          energy: clamp(base.energy + 6),
          sleeping: false,
          bondXp: get().bondXp + 10,
          lastAction: 'feed',
          lastActionAt: Date.now(),
        });
      },

      pet: () => {
        const base = computeDecayed(get());
        set({
          ...base,
          happiness: clamp(base.happiness + 18),
          bondXp: get().bondXp + 8,
          lastAction: 'pet',
          lastActionAt: Date.now(),
        });
      },

      play: () => {
        const base = computeDecayed(get());
        set({
          ...base,
          happiness: clamp(base.happiness + 24),
          energy: clamp(base.energy - 10, 20, 100),
          hunger: clamp(base.hunger - 6, 20, 100),
          sleeping: false,
          bondXp: get().bondXp + 15,
          lastAction: 'play',
          lastActionAt: Date.now(),
        });
      },

      toggleSleep: () => {
        const base = computeDecayed(get());
        const nextSleeping = !get().sleeping;
        set({
          ...base,
          sleeping: nextSleeping,
          energy: nextSleeping ? base.energy : clamp(base.energy + 12),
          lastAction: nextSleeping ? 'sleep' : 'idle',
          lastActionAt: Date.now(),
        });
      },

      rewardTaskDone: () => {
        const base = computeDecayed(get());
        set({
          ...base,
          happiness: clamp(base.happiness + 10),
          bondXp: get().bondXp + 12,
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
