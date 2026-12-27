import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [quickAdd, setQuickAdd] = useState(false);
  const fabScale = useSharedValue(1);

  const routes = state.routes.filter((r: { name: string; key: string }) => TAB_META[r.name]);
  const left = routes.slice(0, 2);
  const right = routes.slice(2);
  const activeRoute = state.routes[state.index]?.name;
  const quickAddDate = activeRoute === 'plan' ? addDaysISO(todayISO(), 1) : todayISO();

  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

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
        android_ripple={{ color: t.colors.ripple, borderless: true, radius: 28 }}
        onPress={() => navigation.navigate(route.name as never)}
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: MIN_TOUCH,
          minHeight: MIN_TOUCH,
          flex: 1,
          borderRadius: t.radius.pill,
          backgroundColor: focused ? t.colors.primaryContainer : 'transparent',
          marginHorizontal: 2,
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
      </Pressable>
    );
  };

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

        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="Quick add task"
          onPressIn={() => {
            if (!t.reduceMotion) fabScale.value = withSpring(0.92, t.motion.springBouncy);
          }}
          onPressOut={() => {
            if (!t.reduceMotion) fabScale.value = withSpring(1, t.motion.springSnappy);
          }}
          onPress={() => setQuickAdd(true)}
          style={[
            styles.fab,
            fabStyle,
            {
              bottom: Math.max(insets.bottom, 10) + 18,
              borderColor: t.colors.glassBorder,
              shadowColor: t.colors.glassShadow,
            },
          ]}
        >
          <LinearGradient
            colors={[t.colors.sageDeep, t.colors.sage]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGrad}
          >
            <Icon name="plus" size={26} color={t.colors.onSage} strokeWidth={2.5} />
          </LinearGradient>
        </AnimatedPressable>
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
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
