import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { GlassSurface } from './GlassSurface';

interface Props {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onClose, children }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(480);

  useEffect(() => {
    y.value = visible
      ? t.reduceMotion ? 0 : withSpring(0, t.motion.springGentle)
      : t.reduceMotion ? 480 : withTiming(480, { duration: 180 });
  }, [visible, t.reduceMotion, t.motion.springGentle, y]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Dismiss"
        style={[styles.backdrop, { backgroundColor: t.colors.scrim }]}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.avoider}
        pointerEvents="box-none"
      >
        <Animated.View style={[sheetStyle, { maxHeight: '88%' }]}>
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
              paddingBottom: insets.bottom + t.spacing.xl,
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
              contentContainerStyle={{ paddingBottom: 4 }}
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
