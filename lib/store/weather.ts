// Local weather store with real Open-Meteo data (never mocked).
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedLocation, WeatherSnapshot } from '../types';

export type WeatherMode = 'off' | 'gps' | 'manual';
export type TempUnit = 'F' | 'C';

interface WeatherState {
  mode: WeatherMode;
  tempUnit: TempUnit;
  savedLocation: SavedLocation | null;
  snapshot: WeatherSnapshot | null;
  loading: boolean;
  error: string | null;
  setMode: (mode: WeatherMode) => void;
  setUnit: (unit: TempUnit) => void;
  setLocation: (loc: SavedLocation | null) => void;
  setSnapshot: (snap: WeatherSnapshot | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (err: string | null) => void;
}

export const useWeather = create<WeatherState>()(
  persist(
    (set) => ({
      mode: 'off',
      tempUnit: 'F',
      savedLocation: null,
      snapshot: null,
      loading: false,
      error: null,
      setMode: (mode) => set({ mode }),
      setUnit: (tempUnit) => set({ tempUnit }),
      setLocation: (savedLocation) => set({ savedLocation }),
      setSnapshot: (snapshot) => set({ snapshot, error: null }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
    }),
    {
      name: 'northernday-weather',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        mode: s.mode,
        tempUnit: s.tempUnit,
        savedLocation: s.savedLocation,
        snapshot: s.snapshot,
      }),
    }
  )
);
