import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AiPersona, AiProviderId, AvatarId, IcsSubscription, PetType } from '../types';

export type Appearance = 'system' | 'light' | 'dark';
export type NotificationLevel = 'all' | 'important' | 'minimal' | 'none';
export type PlanningStyle = 'structured' | 'flexible' | 'minimal';
export type RoomTheme = 'cabin' | 'loft' | 'greenhouse' | 'library' | 'cozy' | 'plant' | 'minimal';

export interface SettingsState {
  onboarded: boolean;
  tourSeen: boolean;
  name: string;
  avatarId: AvatarId;
  avatarUri: string | null;
  wakeMin: number;
  sleepMin: number;
  lunchMin: number;
  dinnerMin: number;
  planningStyle: PlanningStyle;
  notificationLevel: NotificationLevel;
  quietStartMin: number; // default 22:00
  quietEndMin: number; // default 7:00
  privacyMode: boolean; // generic lock-screen text
  notificationsGranted: boolean;
  // Calendar sync (iOS EventKit, Android Calendar, Google OAuth, ICS feeds)
  calendarConnected: boolean;
  selectedCalendarIds: string[];
  syncWindowDays: 7 | 14;
  twoWayExportEnabled: boolean;
  calendarAutoSync: boolean;
  calendarAutoSyncIntervalMin: 0 | 15 | 30 | 60 | 180;
  calendarLastAutoSyncAt: number;
  calendarLastAutoSyncSummary: string;
  googleConnected: boolean;
  googleClientId: string;
  googleAccountEmail: string;
  icsSubscriptions: IcsSubscription[];
  // Room & theme
  roomTheme: RoomTheme;
  petType: PetType;
  appearance: Appearance;
  reduceMotion: boolean;
  highContrast: boolean;
  // Focus & scheduler preferences
  dailyGoalMin: number;
  preferredSessionMin: number;
  shortBreakMin: number;
  autoRestartFocus: boolean;
  // Multi-provider AI agent settings (keys live in secureKeys, NEVER here)
  aiProvider: AiProviderId;
  aiModels: Partial<Record<AiProviderId, string>>;
  aiPersona: AiPersona | null;
  rememberAiKeys: boolean;
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      onboarded: false,
      tourSeen: false,
      name: '',
      avatarId: 'cabin',
      avatarUri: null,
      wakeMin: 7 * 60,
      sleepMin: 23 * 60,
      lunchMin: 12 * 60 + 30,
      dinnerMin: 19 * 60,
      planningStyle: 'flexible',
      notificationLevel: 'important',
      quietStartMin: 22 * 60,
      quietEndMin: 7 * 60,
      privacyMode: false,
      notificationsGranted: false,
      calendarConnected: false,
      selectedCalendarIds: [],
      syncWindowDays: 7,
      twoWayExportEnabled: false,
      calendarAutoSync: true,
      calendarAutoSyncIntervalMin: 30,
      calendarLastAutoSyncAt: 0,
      calendarLastAutoSyncSummary: '',
      googleConnected: false,
      googleClientId: '',
      googleAccountEmail: '',
      icsSubscriptions: [],
      roomTheme: 'cabin',
      petType: 'bunny',
      appearance: 'system',
      reduceMotion: false,
      highContrast: false,
      dailyGoalMin: 180,
      preferredSessionMin: 45,
      shortBreakMin: 10,
      autoRestartFocus: false,
      aiProvider: 'gemini',
      aiModels: {},
      aiPersona: null,
      rememberAiKeys: false,
      set: (patch) => set(patch),
    }),
    {
      name: 'northernday-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
