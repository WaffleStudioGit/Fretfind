/** Lightweight autocorrelation pitch detector for mic tuner / follow-scroll. */

export type PitchSample = {
  hz: number | null;
  note: string | null;
  /** Cents vs nearest chromatic note (legacy / compact display). */
  cents: number | null;
  rms: number;
};

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function hzToNote(hz: number): { note: string; cents: number } {
  const midi = 69 + 12 * Math.log2(hz / 440);
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const name = NOTE_NAMES[((rounded % 12) + 12) % 12] ?? "?";
  const octave = Math.floor(rounded / 12) - 1;
  return { note: `${name}${octave}`, cents };
}

/**
 * Autocorrelation pitch detect tuned for guitar open-string range.
 * Optional `targetHz` narrows the search window (±1 octave around target).
 */
export function detectPitch(
  buf: Float32Array,
  sampleRate: number,
  targetHz?: number | null,
): PitchSample {
  let rms = 0;
  for (let i = 0; i < buf.length; i += 1) {
    const v = buf[i] ?? 0;
    rms += v * v;
  }
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.008) return { hz: null, note: null, cents: null, rms };

  const size = buf.length;
  const minHz = targetHz ? Math.max(70, targetHz / 1.8) : 70;
  const maxHz = targetHz ? Math.min(1200, targetHz * 1.8) : 1100;
  const minOffset = Math.max(1, Math.floor(sampleRate / maxHz));
  const maxOffset = Math.min(Math.floor(size / 2), Math.floor(sampleRate / minHz));

  let bestOffset = -1;
  let bestCorrelation = 0;

  // Difference-function style peak search (YIN-inspired, lightweight).
  for (let offset = minOffset; offset <= maxOffset; offset += 1) {
    let diff = 0;
    const count = size - offset;
    for (let i = 0; i < count; i += 1) {
      const d = (buf[i] ?? 0) - (buf[i + offset] ?? 0);
      diff += d * d;
    }
    const correlation = 1 - diff / (count || 1);
    if (correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
    }
  }

  if (bestCorrelation > 0.75 && bestOffset > 0) {
    // Parabolic interpolation around peak for sub-sample Hz.
    const o = bestOffset;
    const corrAt = (offset: number) => {
      let diff = 0;
      const count = size - offset;
      for (let i = 0; i < count; i += 1) {
        const d = (buf[i] ?? 0) - (buf[i + offset] ?? 0);
        diff += d * d;
      }
      return 1 - diff / (count || 1);
    };
    let refined = o;
    if (o > minOffset && o < maxOffset) {
      const y0 = corrAt(o - 1);
      const y1 = bestCorrelation;
      const y2 = corrAt(o + 1);
      const denom = y0 - 2 * y1 + y2;
      if (Math.abs(denom) > 1e-9) {
        refined = o + (y0 - y2) / (2 * denom);
      }
    }
    const hz = sampleRate / refined;
    if (hz >= minHz && hz <= maxHz) {
      const mapped = hzToNote(hz);
      return { hz, note: mapped.note, cents: mapped.cents, rms };
    }
  }
  return { hz: null, note: null, cents: null, rms };
}

export async function openMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });
}
