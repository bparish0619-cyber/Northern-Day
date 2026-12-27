import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, MIN_TOUCH } from '../theme';
import { Text } from './Text';
import { QuickAddSheet } from './QuickAddSheet';
import { TabIcon, TabName } from './TabIcon';
import { Icon } from './Icons';
import { addDaysISO, todayISO } from '../lib/types';

type BottomTabBarProps = { state: any; navigation: any; descriptors?: any; insets?: any };

const TAB_META: Record<string, { label: string }> = {
  today: { label: 'Today' },
  room: { label: 'Room' },
  plan: { label: 'Plan' },
  profile: { label: 'Profile' },
};

export function TabletShell({ state, navigation }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [quickAdd, setQuickAdd] = useState(false);
  const routes = state.routes.filter((r: { name: string; key: string }) => TAB_META[r.name]);
  const activeRoute = state.routes[state.index]?.name;
  const quickAddDate = activeRoute === 'plan' ? addDaysISO(todayISO(), 1) : todayISO();

  return (
    <>
      <View
        style={{
          width: 100,
          backgroundColor: t.colors.glassBgStrong,
          borderRightWidth: 1,
          borderRightColor: t.colors.borderStrong,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Text variant="cardTitle" color={t.colors.sageDeep} center style={{ marginBottom: 12 }}>
          Northern{'\n'}Day
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quick add task"
          onPress={() => setQuickAdd(true)}
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: t.colors.sage,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
            elevation: 3,
          }}
        >
          <Icon name="plus" size={24} color={t.colors.onSage} strokeWidth={2.5} />
        </Pressable>
        {routes.map((route: { name: string; key: string }) => {
          const index = state.routes.findIndex((r: { key: string }) => r.key === route.key);
          const focused = state.index === index;
          const meta = TAB_META[route.name];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              onPress={() => navigation.navigate(route.name as never)}
              style={{
                width: 76,
                minHeight: MIN_TOUCH + 10,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: t.radius.md,
                backgroundColor: focused ? t.colors.primaryContainer : 'transparent',
              }}
            >
              <TabIcon
                name={route.name as TabName}
                color={focused ? t.colors.onPrimaryContainer : t.colors.faint}
                focused={focused}
              />
              <Text variant="caption" color={focused ? t.colors.onPrimaryContainer : t.colors.sub}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <QuickAddSheet visible={quickAdd} onClose={() => setQuickAdd(false)} defaultDate={quickAddDate} />
    </>
  );
}
