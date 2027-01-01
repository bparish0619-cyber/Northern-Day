import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, MIN_TOUCH } from '../theme';
import { Text } from './Text';
import { QuickAddSheet } from './QuickAddSheet';
import { TabIcon, TabName } from './TabIcon';
import { GlassSurface } from './GlassSurface';
import { Icon } from './Icons';
import { addDaysISO, todayISO } from '../lib/types';

type BottomTabBarProps = { state: any; navigation: any; descriptors?: any; insets?: any };

const TAB_META: Record<string, { label: string }> = {
  today: { label: 'Today' },
  room: { label: 'Room' },
  plan: { label: 'Plan' },
  profile: { label: 'Profile' },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [quickAdd, setQuickAdd] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKbOpen(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKbOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const routes = state.routes.filter((r: { name: string; key: string }) => TAB_META[r.name]);
  const left = routes.slice(0, 2);
  const right = routes.slice(2);
  const activeRoute = state.routes[state.index]?.name;
  const quickAddDate = activeRoute === 'plan' ? addDaysISO(todayISO(), 1) : todayISO();

  const renderTab = (route: (typeof routes)[number]) => {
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
        style={{ flex: 1, marginHorizontal: 2 }}
      >
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: MIN_TOUCH,
            minHeight: MIN_TOUCH,
            borderRadius: t.radius.pill,
            backgroundColor: focused ? t.colors.primaryContainer : 'transparent',
            borderWidth: 1.2,
            borderColor: focused ? (t.dark ? 'rgba(138,208,133,0.45)' : 'rgba(63,91,61,0.28)') : 'transparent',
            paddingVertical: 4,
          }}
        >
          <TabIcon
            name={route.name as TabName}
            color={focused ? t.colors.onPrimaryContainer : t.colors.faint}
            focused={focused}
          />
          <Text
            variant="caption"
            color={focused ? t.colors.onPrimaryContainer : t.colors.sub}
            style={{ fontFamily: focused ? 'Karla_700Bold' : 'Karla_400Regular', marginTop: 1, fontSize: 10.5 }}
          >
            {meta.label}
          </Text>
        </View>
      </Pressable>
    );
  };

  if (kbOpen) {
    return <QuickAddSheet visible={quickAdd} onClose={() => setQuickAdd(false)} defaultDate={quickAddDate} />;
  }

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[
          styles.wrapper,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <GlassSurface
          borderRadius={t.radius.pill}
          intensity={44}
          strong
          style={styles.capsule}
          contentStyle={styles.capsuleRow}
        >
          {left.map(renderTab)}
          <View style={styles.fabSpacer} />
          {right.map(renderTab)}
        </GlassSurface>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quick add task"
          onPress={() => setQuickAdd(true)}
          style={({ pressed }) => [
            styles.fab,
            {
              bottom: Math.max(insets.bottom, 10) + 18,
              borderColor: t.colors.glassBorder,
              shadowColor: t.colors.glassShadow,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <LinearGradient
            colors={t.dark ? ['#5C8A5A', t.colors.sage] : [t.colors.sageDeep, t.colors.sage]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGrad}
          >
            <Icon name="plus" size={26} color={t.colors.onSage} strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>
      </View>
      <QuickAddSheet visible={quickAdd} onClose={() => setQuickAdd(false)} defaultDate={quickAddDate} />
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 0,
    alignItems: 'center',
  },
  capsule: {
    width: '100%',
    maxWidth: 460,
  },
  capsuleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  fabSpacer: {
    width: 64,
  },
  fab: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowOpacity: 0.48,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 7,
  },
  fabGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
