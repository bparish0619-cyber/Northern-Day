import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, LayoutChangeEvent, Platform } from 'react-native';

/**
 * Computes the exact extra bottom padding needed on Android so text inputs sit cleanly
 * above the soft keyboard on both legacy (adjustResize) and Android 15/16+ edge-to-edge
 * devices (where the window stays full-height behind the keyboard) as well as inside Modals.
 *
 * Uses max-observed container height vs. live height so we never double-pad when the OS
 * already resizes the window, and never leave a gap/white bar above the keyboard.
 */
export function useAndroidKeyboardInset(options?: { isModal?: boolean }) {
  const isModal = options?.isModal ?? false;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [layoutHeight, setLayoutHeight] = useState(0);
  const maxHeightRef = useRef(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      const h = Math.round(e.endCoordinates?.height ?? 0);
      if (h > 0) setKeyboardHeight(h);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      if (Platform.OS !== 'android') return;
      const h = Math.round(e.nativeEvent.layout.height);
      if (h <= 0) return;
      setLayoutHeight(h);
      if (keyboardHeight === 0 && h > maxHeightRef.current) {
        maxHeightRef.current = h;
      }
    },
    [keyboardHeight]
  );

  if (Platform.OS !== 'android' || keyboardHeight === 0) {
    return { inset: 0, keyboardVisible: false, onLayout };
  }

  // Inside a transparent Modal, Android never resizes the host viewport reliably.
  if (isModal) {
    return { inset: keyboardHeight, keyboardVisible: true, onLayout };
  }

  const maxH = maxHeightRef.current;
  const actualShrink = maxH > 0 && layoutHeight > 0 ? Math.max(0, maxH - layoutHeight) : 0;
  // Add a small 8dp breathing margin when we supply the inset ourselves so the focused
  // input border and caret never sit flush against the top edge of the keyboard toolbar.
  const remaining = Math.max(0, keyboardHeight - actualShrink);
  const inset = remaining > 0 ? remaining + 8 : 0;

  return { inset, keyboardVisible: true, onLayout };
}
