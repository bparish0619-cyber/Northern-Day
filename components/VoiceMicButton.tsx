import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useTheme } from '../theme';
import { Icon } from './Icons';
import { Text } from './Text';

interface Props {
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (message: string) => void;
  continuous?: boolean;
  label?: string;
  compact?: boolean;
}

export function VoiceMicButton({
  onResult,
  onError,
  continuous = false,
  label,
  compact = true,
}: Props) {
  const t = useTheme();
  const c = t.colors;
  const [listening, setListening] = useState(false);
  const activeRef = useRef(false);

  useSpeechRecognitionEvent('result', (event) => {
    if (!activeRef.current) return;
    const text = event.results?.[0]?.transcript?.trim() ?? '';
    if (text) {
      onResult(text, Boolean(event.isFinal));
    }
  });

  useSpeechRecognitionEvent('end', () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    setListening(false);
  });

  useSpeechRecognitionEvent('error', (event) => {
    if (!activeRef.current) return;
    activeRef.current = false;
    setListening(false);
    if (event.error !== 'no-speech' && event.error !== 'aborted') {
      onError?.(event.message || 'Voice capture unavailable on this device.');
    }
  });

  const toggle = async () => {
    if (activeRef.current) {
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        activeRef.current = false;
        setListening(false);
      }
      return;
    }

    try {
      const available = ExpoSpeechRecognitionModule.isRecognitionAvailable();
      if (!available) {
        onError?.('Speech recognition is not available on this device.');
        return;
      }
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) {
        onError?.('Microphone permission is needed for voice capture.');
        return;
      }
      activeRef.current = true;
      setListening(true);
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous,
      });
    } catch {
      activeRef.current = false;
      setListening(false);
      onError?.('Could not start voice capture.');
    }
  };

  if (!compact || label) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: listening }}
        accessibilityLabel={listening ? 'Stop voice capture' : label ?? 'Start voice capture'}
        onPress={toggle}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          minHeight: 42,
          paddingHorizontal: 14,
          borderRadius: t.radius.pill,
          borderWidth: 1.2,
          borderColor: listening ? c.terra : c.borderStrong,
          backgroundColor: listening ? c.mustFill : c.surfaceAlt,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icon name={listening ? 'stop' : 'mic'} size={16} color={listening ? c.mustText : c.ink} />
        <Text
          variant="caption"
          color={listening ? c.mustText : c.ink}
          style={{ fontFamily: 'Karla_700Bold' }}
        >
          {listening ? 'Stop listening' : label ?? 'Voice'}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: listening }}
      accessibilityLabel={listening ? 'Stop voice capture' : 'Start voice capture'}
      onPress={toggle}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1.2,
        borderColor: listening ? c.terra : c.borderStrong,
        backgroundColor: listening ? c.mustFill : c.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View>
        <Icon name={listening ? 'stop' : 'mic'} size={19} color={listening ? c.mustText : c.ink} />
      </View>
    </Pressable>
  );
}
