// Runtime audio controller for offline synthesized soundscapes and local "My Music" files.
import { create } from 'zustand';
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { EncodingType, File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import { SoundscapeId, buildSoundscapeWavBase64 } from '../study/soundscapeWav';

export interface MusicTrack {
  name: string;
  uri: string;
}

interface AmbienceState {
  activeSoundscape: SoundscapeId | null;
  musicTrack: MusicTrack | null;
  playing: boolean;
  loading: boolean;
  volume: number;
  error: string | null;
  playSoundscape: (id: SoundscapeId) => Promise<void>;
  pickAndPlayMusic: () => Promise<void>;
  togglePlayPause: () => void;
  setVolume: (v: number) => void;
  stop: () => void;
}

let currentPlayer: AudioPlayer | null = null;
const cachedWavUris: Partial<Record<SoundscapeId, string>> = {};

function releasePlayer() {
  if (currentPlayer) {
    try {
      currentPlayer.pause();
      currentPlayer.release();
    } catch {
      // already released
    }
    currentPlayer = null;
  }
}

async function ensureSoundscapeUri(id: SoundscapeId): Promise<string> {
  if (cachedWavUris[id]) return cachedWavUris[id]!;
  const base64 = buildSoundscapeWavBase64(id, 8);
  if (Platform.OS === 'web') {
    const uri = `data:audio/wav;base64,${base64}`;
    cachedWavUris[id] = uri;
    return uri;
  }
  const file = new File(Paths.cache, `nd_soundscape_${id}_v1.wav`);
  if (!file.exists) {
    file.write(base64, { encoding: EncodingType.Base64 });
  }
  cachedWavUris[id] = file.uri;
  return file.uri;
}

export const useAmbience = create<AmbienceState>((set, get) => ({
  activeSoundscape: null,
  musicTrack: null,
  playing: false,
  loading: false,
  volume: 0.45,
  error: null,

  playSoundscape: async (id) => {
    const cur = get();
    if (cur.activeSoundscape === id && cur.playing) {
      cur.togglePlayPause();
      return;
    }
    set({ loading: true, error: null });
    try {
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }).catch(() => {});
      const uri = await ensureSoundscapeUri(id);
      releasePlayer();
      const player = createAudioPlayer({ uri });
      player.loop = true;
      player.volume = get().volume;
      player.play();
      currentPlayer = player;
      set({ activeSoundscape: id, musicTrack: null, playing: true, loading: false, error: null });
    } catch (err: any) {
      set({
        loading: false,
        playing: false,
        error: err instanceof Error ? err.message : 'Unable to start soundscape audio.',
      });
    }
  },

  pickAndPlayMusic: async () => {
    set({ error: null });
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      set({ loading: true });
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }).catch(() => {});
      releasePlayer();
      const player = createAudioPlayer({ uri: asset.uri });
      player.loop = true;
      player.volume = get().volume;
      player.play();
      currentPlayer = player;
      set({
        activeSoundscape: null,
        musicTrack: { name: asset.name ?? 'Local track', uri: asset.uri },
        playing: true,
        loading: false,
      });
    } catch (err: any) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Could not open audio file.',
      });
    }
  },

  togglePlayPause: () => {
    const st = get();
    if (!currentPlayer) return;
    try {
      if (st.playing) {
        currentPlayer.pause();
        set({ playing: false });
      } else {
        currentPlayer.play();
        set({ playing: true });
      }
    } catch {
      set({ playing: false });
    }
  },

  setVolume: (v) => {
    const clamped = Math.max(0, Math.min(1, v));
    set({ volume: clamped });
    if (currentPlayer) {
      try {
        currentPlayer.volume = clamped;
      } catch {
        // ignore
      }
    }
  },

  stop: () => {
    releasePlayer();
    set({ activeSoundscape: null, musicTrack: null, playing: false });
  },
}));
