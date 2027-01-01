import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { AppState, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SystemUI from 'expo-system-ui';
import { useFonts } from 'expo-font';
import { ThemeProvider, useTheme } from '../theme';
import { ToastProvider } from '../components/Toast';
import { useSettings } from '../lib/store/settings';
import { useTasks } from '../lib/store/tasks';
import { useStudy } from '../lib/store/study';
import { recoverFocusState } from '../lib/study/focus';
import { refreshSavedWeatherIfStale } from '../lib/weather';
import { runAutoCalendarSyncIfDue } from '../lib/calendar';
import { todayISO } from '../lib/types';
import { syncTodayReminders } from '../lib/notifications';

function AppStack() {
  const t = useTheme();
  const seedRoutines = useTasks((s) => s.seedRoutinesForDate);
  const tasks = useTasks((s) => s.tasks);
  const notificationLevel = useSettings((s) => s.notificationLevel);
  const quietStartMin = useSettings((s) => s.quietStartMin);
  const quietEndMin = useSettings((s) => s.quietEndMin);
  const privacyMode = useSettings((s) => s.privacyMode);
  const notificationsGranted = useSettings((s) => s.notificationsGranted);
  const calendarAutoSync = useSettings((s) => s.calendarAutoSync);
  const calendarAutoSyncIntervalMin = useSettings((s) => s.calendarAutoSyncIntervalMin);
  const setSettings = useSettings((s) => s.set);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(t.colors.bg).catch(() => {});
  }, [t.colors.bg]);

  useEffect(() => {
    seedRoutines(todayISO());
    // Recover any interrupted focus session cleanly on startup
    const cur = useStudy.getState().activeFocus;
    if (cur && cur.running) {
      const recovered = recoverFocusState(cur, Date.now());
      useStudy.getState().setActiveFocus(recovered);
    }
    // Gently refresh stale weather cache off the critical frame
    const weatherTimer = setTimeout(() => {
      refreshSavedWeatherIfStale().catch(() => {});
    }, 600);
    return () => clearTimeout(weatherTimer);
  }, [seedRoutines]);

  // Automatic calendar sync on app startup, foreground resume, and active interval
  useEffect(() => {
    if (!calendarAutoSync) return;
    const startupTimer = setTimeout(() => {
      runAutoCalendarSyncIfDue({ onAppOpen: true }).catch(() => {});
    }, 1200);

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        runAutoCalendarSyncIfDue({ onAppOpen: true }).catch(() => {});
      }
    });

    const intervalId =
      calendarAutoSyncIntervalMin > 0
        ? setInterval(() => {
            runAutoCalendarSyncIfDue().catch(() => {});
          }, Math.max(5, calendarAutoSyncIntervalMin) * 60_000)
        : null;

    return () => {
      clearTimeout(startupTimer);
      sub.remove();
      if (intervalId) clearInterval(intervalId);
    };
  }, [calendarAutoSync, calendarAutoSyncIntervalMin]);

  useEffect(() => {
    const id = setTimeout(() => {
      syncTodayReminders(tasks, {
        notificationLevel,
        quietStartMin,
        quietEndMin,
        privacyMode,
        notificationsGranted,
      }).then(async ({ failed }) => {
        if (failed === 0 || !notificationsGranted) return;
        try {
          const { granted } = await Notifications.getPermissionsAsync();
          if (!granted) setSettings({ notificationsGranted: false });
        } catch (error) {
          console.warn('[notifications] failed to re-check permission status', error);
        }
      });
    }, 0);
    return () => clearTimeout(id);
  }, [tasks, notificationLevel, quietStartMin, quietEndMin, privacyMode, notificationsGranted, setSettings]);

  return (
    <ToastProvider>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.colors.bg },
          animation: t.reduceMotion ? 'none' : 'fade_from_bottom',
        }}
      />
    </ToastProvider>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const rootBg = scheme === 'dark' ? '#16141B' : '#F2E8D5';
  const [fontsLoaded, fontError] = useFonts({
    Quicksand_600SemiBold: require('@expo-google-fonts/quicksand/600SemiBold/Quicksand_600SemiBold.ttf'),
    Quicksand_700Bold: require('@expo-google-fonts/quicksand/700Bold/Quicksand_700Bold.ttf'),
    Karla_400Regular: require('@expo-google-fonts/karla/400Regular/Karla_400Regular.ttf'),
    Karla_600SemiBold: require('@expo-google-fonts/karla/600SemiBold/Karla_600SemiBold.ttf'),
    Karla_700Bold: require('@expo-google-fonts/karla/700Bold/Karla_700Bold.ttf'),
  });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: rootBg }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppStack />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
