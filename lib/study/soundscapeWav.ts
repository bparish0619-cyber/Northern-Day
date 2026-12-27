// Pure TypeScript offline stereo WAV synthesizer for Northern Day's ambient soundscapes.
// Generates seamless crossfaded PCM loops directly on-device (no streaming, no downloads).

export type SoundscapeId =
  | 'rain'
  | 'ocean'
  | 'forest'
  | 'soft-keys'
  | 'piano'
  | 'fireplace'
  | 'wind'
  | 'night';

export interface SoundscapeProfile {
  id: SoundscapeId;
  label: string;
  subtitle: string;
  icon: 'rain' | 'waves' | 'tree' | 'keys' | 'music' | 'flame' | 'wind' | 'moon';
}

export const SOUNDSCAPES: SoundscapeProfile[] = [
  { id: 'rain', label: 'Rain on glass', subtitle: 'Soft, steady rainfall', icon: 'rain' },
  { id: 'ocean', label: 'Quiet ocean', subtitle: 'Slow rolling waves', icon: 'waves' },
  { id: 'forest', label: 'Forest dusk', subtitle: 'Warm rustling canopy', icon: 'tree' },
  { id: 'soft-keys', label: 'Soft keys', subtitle: 'Ambient Rhodes chords', icon: 'keys' },
  { id: 'piano', label: 'Gentle piano', subtitle: 'Slow warm piano notes', icon: 'music' },
  { id: 'fireplace', label: 'Fireplace', subtitle: 'Warm crackling embers', icon: 'flame' },
  { id: 'wind', label: 'Slow wind', subtitle: 'Drifting soft breeze', icon: 'wind' },
  { id: 'night', label: 'Quiet night', subtitle: 'Crickets & still air', icon: 'moon' },
];

const SAMPLE_RATE = 16000;
const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function uint8ToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triplet = (a << 16) | (b << 8) | c;
    out += BASE64_CHARS[(triplet >> 18) & 63];
    out += BASE64_CHARS[(triplet >> 12) & 63];
    out += i + 1 < bytes.length ? BASE64_CHARS[(triplet >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? BASE64_CHARS[triplet & 63] : '=';
  }
  return out;
}

// Deterministic fast PRNG (Mulberry32) so loops are consistent and glitch-free
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoiseBuffer(len: number, color: 'pink' | 'brown', rng: () => number): Float32Array {
  const out = new Float32Array(len);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, brown = 0;
  for (let i = 0; i < len; i += 1) {
    const w = rng() * 2 - 1;
    if (color === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      brown = (brown + 0.024 * w) / 1.024;
      out[i] = Math.tanh(brown * 3.1) * 0.68;
    }
  }
  return out;
}

function lowpass(samples: Float32Array, alpha: number) {
  let y = 0;
  for (let i = 0; i < samples.length; i += 1) {
    y += alpha * (samples[i] - y);
    samples[i] = y;
  }
}

function synthesizeChannel(id: SoundscapeId, frames: number, fadeFrames: number, rng: () => number, ch: number): Float32Array {
  const total = frames + fadeFrames;
  const buf = new Float32Array(total);
  const twoPi = Math.PI * 2;

  if (id === 'rain') {
    const pink = makeNoiseBuffer(total, 'pink', rng);
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(pink, 0.55);
    lowpass(brown, 0.14);
    for (let i = 0; i < total; i += 1) {
      buf[i] = pink[i] * 0.48 + brown[i] * 0.24;
    }
    // Delicate droplets
    for (let d = 0; d < 28; d += 1) {
      const start = Math.floor(rng() * (total - 900));
      const freq = 1400 + rng() * 1400;
      const amp = 0.02 + rng() * 0.03;
      for (let j = 0; j < 700; j += 1) {
        const env = Math.exp(-j / 140);
        buf[start + j] += Math.sin(twoPi * freq * (1 - j / 1400) * (j / SAMPLE_RATE)) * amp * env;
      }
    }
  } else if (id === 'ocean') {
    const brown = makeNoiseBuffer(total, 'brown', rng);
    const pink = makeNoiseBuffer(total, 'pink', rng);
    lowpass(brown, 0.12);
    lowpass(pink, 0.36);
    const phase = ch * 0.8;
    for (let i = 0; i < total; i += 1) {
      const t = i / SAMPLE_RATE;
      const wave = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(twoPi * (t / 6.0) + phase));
      const foam = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(twoPi * (t / 6.0) + phase - 0.5));
      buf[i] = brown[i] * 0.52 * wave + pink[i] * 0.14 * foam;
    }
  } else if (id === 'forest') {
    const pink = makeNoiseBuffer(total, 'pink', rng);
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(pink, 0.32);
    lowpass(brown, 0.10);
    for (let i = 0; i < total; i += 1) {
      const t = i / SAMPLE_RATE;
      const breeze = 0.65 + 0.35 * Math.sin(twoPi * (t / 8.0) + ch * 1.1);
      buf[i] = pink[i] * 0.34 * breeze + brown[i] * 0.22;
    }
    // Gentle distant bird notes
    for (let b = 0; b < 3; b += 1) {
      const start = Math.floor((0.15 + rng() * 0.7) * frames);
      const base = 2400 + rng() * 600;
      for (let j = 0; j < 2600 && start + j < total; j += 1) {
        const u = j / 2600;
        const env = Math.sin(Math.PI * u) * Math.exp(-u * 1.4);
        const f = base * (1 + 0.16 * Math.sin(Math.PI * u));
        buf[start + j] += Math.sin(twoPi * f * (j / SAMPLE_RATE)) * 0.025 * env;
      }
    }
  } else if (id === 'fireplace') {
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(brown, 0.09);
    for (let i = 0; i < total; i += 1) {
      const t = i / SAMPLE_RATE;
      const flicker = 0.78 + 0.22 * Math.sin(twoPi * 0.4 * t + ch);
      buf[i] = brown[i] * 0.46 * flicker;
    }
    // Soft ember crackles & occasional warm pop
    for (let c = 0; c < 46; c += 1) {
      const start = Math.floor(rng() * (total - 600));
      const pop = rng() < 0.16;
      const len = pop ? 520 : 190;
      const amp = pop ? 0.16 + rng() * 0.10 : 0.04 + rng() * 0.06;
      for (let j = 0; j < len; j += 1) {
        const env = Math.exp(-j / (pop ? 140 : 42));
        buf[start + j] += (rng() * 2 - 1) * amp * env;
      }
    }
  } else if (id === 'wind') {
    const pink = makeNoiseBuffer(total, 'pink', rng);
    const brown = makeNoiseBuffer(total, 'brown', rng);
    let y = 0;
    for (let i = 0; i < total; i += 1) {
      const t = i / SAMPLE_RATE;
      const gust = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(twoPi * (t / 4.0) + ch * 0.7));
      const alpha = 0.06 + 0.18 * gust;
      y += alpha * (pink[i] - y);
      buf[i] = y * 0.62 * (0.65 + 0.35 * gust) + brown[i] * 0.18;
    }
  } else if (id === 'night') {
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(brown, 0.08);
    const f1 = ch === 0 ? 4120 : 4480;
    const rate = ch === 0 ? 11.5 : 13.0;
    for (let i = 0; i < total; i += 1) {
      const t = i / SAMPLE_RATE;
      const chirp = Math.pow(0.5 + 0.5 * Math.sin(twoPi * rate * t), 4);
      const swell = Math.pow(0.5 + 0.5 * Math.sin(twoPi * (t / 4.0) + ch * 1.5), 2);
      buf[i] = brown[i] * 0.18 + Math.sin(twoPi * f1 * t) * 0.008 * chirp * swell;
    }
  } else if (id === 'soft-keys') {
    const chords = [
      [130.81, 164.81, 196.0, 246.94],
      [110.0, 130.81, 164.81, 196.0],
      [87.31, 130.81, 164.81, 220.0],
      [98.0, 146.83, 196.0, 220.0],
    ];
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(brown, 0.08);
    for (let i = 0; i < total; i += 1) buf[i] = brown[i] * 0.05;
    const chordLen = Math.floor(frames / chords.length);
    chords.forEach((chord, ci) => {
      const start = ci * chordLen;
      chord.forEach((freq, ni) => {
        const delay = ni * 900 + ch * 160;
        const amp = ni === 0 ? 0.07 : 0.048;
        for (let j = 0; j < chordLen + 10000 && start + delay + j < total; j += 1) {
          const t = j / SAMPLE_RATE;
          const env = (1 - Math.exp(-t * 45)) * Math.exp(-t * 0.85);
          const mod = Math.sin(twoPi * freq * 2 * t) * 0.45 * Math.exp(-t * 2.2);
          buf[start + delay + j] += Math.sin(twoPi * freq * t + mod) * amp * env;
        }
      });
    });
  } else if (id === 'piano') {
    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 220.0, 261.63, 329.63, 440.0, 329.63, 174.61, 220.0];
    const step = Math.floor(frames / notes.length);
    const brown = makeNoiseBuffer(total, 'brown', rng);
    lowpass(brown, 0.06);
    for (let i = 0; i < total; i += 1) buf[i] = brown[i] * 0.035;
    notes.forEach((freq, idx) => {
      const start = idx * step + ch * 240;
      const dur = Math.min(total - start, SAMPLE_RATE * 2.6);
      for (let j = 0; j < dur; j += 1) {
        const t = j / SAMPLE_RATE;
        const env = (1 - Math.exp(-t * 85)) * Math.exp(-t * 1.45);
        const s =
          Math.sin(twoPi * freq * t) * 0.65 +
          Math.sin(twoPi * freq * 2.001 * t) * 0.25 * Math.exp(-t * 2.0) +
          Math.sin(twoPi * freq * 3.004 * t) * 0.1 * Math.exp(-t * 3.2);
        buf[start + j] += s * 0.11 * env;
      }
    });
  }

  // Seamless tail-to-head crossfade so loop point has zero click
  const out = new Float32Array(frames);
  for (let i = 0; i < frames; i += 1) {
    if (i < fadeFrames) {
      const t = i / fadeFrames;
      out[i] = buf[i] * t + buf[frames + i] * (1 - t);
    } else {
      out[i] = buf[i];
    }
  }
  return out;
}

/** Synthesizes a seamless 8-second stereo 16-bit PCM WAV encoded as base64. */
export function buildSoundscapeWavBase64(id: SoundscapeId, seconds = 8): string {
  const frames = Math.floor(SAMPLE_RATE * seconds);
  const fadeFrames = Math.floor(SAMPLE_RATE * 0.6);
  const seed = id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const left = synthesizeChannel(id, frames, fadeFrames, makeRng(seed + 11), 0);
  const right = synthesizeChannel(id, frames, fadeFrames, makeRng(seed + 97), 1);

  const numChannels = 2;
  const bitsPerSample = 16;
  const dataSize = frames * numChannels * 2;
  const wav = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wav);
  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < frames; i += 1) {
    const l = Math.max(-0.98, Math.min(0.98, Math.tanh(left[i] * 1.15)));
    const r = Math.max(-0.98, Math.min(0.98, Math.tanh(right[i] * 1.15)));
    view.setInt16(offset, Math.round(l * 32767), true);
    view.setInt16(offset + 2, Math.round(r * 32767), true);
    offset += 4;
  }
  return uint8ToBase64(new Uint8Array(wav));
}
