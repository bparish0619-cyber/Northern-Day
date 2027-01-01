import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useAndroidKeyboardInset } from '../lib/useKeyboardInset';
import { GlassSurface } from './GlassSurface';

interface Props {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, children }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const kb = useAndroidKeyboardInset({ isModal: true });
  const y = useSharedValue(480);

  useEffect(() => {
    y.value = withTiming(visible ? 0 : 480, {
      duration: t.reduceMotion ? 0 : visible ? 220 : 160,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible, t.reduceMotion, y]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Dismiss"
        style={[styles.backdrop, { backgroundColor: t.colors.scrim }]}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.avoider, kb.inset > 0 ? { paddingBottom: kb.inset } : undefined]}
        pointerEvents="box-none"
      >
        <Animated.View style={[sheetStyle, { maxHeight: kb.keyboardVisible ? '92%' : '88%' }]}>
          <GlassSurface
            strong
            intensity={46}
            borderRadius={t.radius.xl}
            style={{
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              borderBottomWidth: 0,
            }}
            contentStyle={{
              paddingHorizontal: t.spacing.xl,
              paddingTop: t.spacing.md,
              paddingBottom: (kb.keyboardVisible ? 10 : insets.bottom) + t.spacing.lg,
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: t.colors.faint,
                opacity: 0.7,
                marginBottom: t.spacing.lg,
              }}
            />
            <ScrollView
              style={{ flexShrink: 1 }}
              contentContainerStyle={{ paddingBottom: 8 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </GlassSurface>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  avoider: { flex: 1, justifyContent: 'flex-end' },
});
