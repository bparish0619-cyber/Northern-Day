import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Text } from './Text';
import { Icon } from './Icons';

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const ToastContext = createContext<{ show: (t: ToastState) => void }>({ show: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const show = useCallback((next: ToastState) => {
    if (timer.current) clearTimeout(timer.current);
    setToast(next);
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast && (
        <Animated.View
          entering={t.reduceMotion ? undefined : FadeInDown.springify().damping(18)}
          exiting={t.reduceMotion ? undefined : FadeOutDown.duration(160)}
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: t.spacing.lg,
            right: t.spacing.lg,
            bottom: insets.bottom + 94,
            backgroundColor: t.colors.toastBg,
            borderRadius: t.radius.pill,
            paddingHorizontal: t.spacing.lg,
            paddingVertical: 13,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            borderWidth: 1,
            borderColor: t.dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,248,232,0.18)',
            shadowColor: '#000',
            shadowOpacity: 0.28,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 6 },
            elevation: 8,
          }}
        >
          <Icon name="check" size={16} color={t.dark ? t.colors.sageDeep : '#A8CFA4'} strokeWidth={2.5} />
          <View style={{ flex: 1 }}>
            <Text variant="taskTitle" color={t.colors.toastText} numberOfLines={2}>
              {toast.message}
            </Text>
          </View>
          {toast.actionLabel && (
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => {
                toast.onAction?.();
                setToast(null);
              }}
            >
              <Text variant="bodyBold" color={t.colors.terra}>{toast.actionLabel}</Text>
            </Pressable>
          )}
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}
