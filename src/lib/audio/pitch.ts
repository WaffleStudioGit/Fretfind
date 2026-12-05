/** Lightweight autocorrelation pitch detector for mic tuner / follow-scroll. */

export type PitchSample = {
  hz: number | null;
  note: string | null;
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

export function detectPitch(buf: Float32Array, sampleRate: number): PitchSample {
  let rms = 0;
  for (let i = 0; i < buf.length; i += 1) {
    const v = buf[i] ?? 0;
    rms += v * v;
  }
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return { hz: null, note: null, cents: null, rms };

  const size = buf.length;
  const maxSamples = Math.floor(size / 2);
  let bestOffset = -1;
  let bestCorrelation = 0;
  let lastCorrelation = 1;

  for (let offset = 0; offset < maxSamples; offset += 1) {
    let correlation = 0;
    for (let i = 0; i < maxSamples; i += 1) {
      correlation += Math.abs((buf[i] ?? 0) - (buf[i + offset] ?? 0));
    }
    correlation = 1 - correlation / maxSamples;
    if (correlation > 0.9 && correlation > lastCorrelation) {
      found: {
        // rising edge of correlation peak
      }
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestOffset = offset;
      }
    }
    lastCorrelation = correlation;
  }

  if (bestCorrelation > 0.01 && bestOffset > 0) {
    const hz = sampleRate / bestOffset;
    if (hz >= 70 && hz <= 1200) {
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
