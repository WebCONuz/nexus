/** Everything is synthesised, so there are no files to load. */

/** Ratios to the root: a fifth and two octaves. The last one is slightly off, so it beats. */
const VOICES = [
  { ratio: 1, level: 0.5 },
  { ratio: 1.5, level: 0.22 },
  { ratio: 2, level: 0.16 },
  { ratio: 4.02, level: 0.05 },
];
const AMBIENCE_LEVEL = 0.5;

/** `tap` is a short falling blip, `save` is two notes going up. Times in seconds. */
const cues = {
  tap: [{ from: 1400, to: 700, after: 0, length: 0.05, level: 0.12 }],
  save: [
    { from: 660, to: 660, after: 0, length: 0.14, level: 0.14 },
    { from: 990, to: 990, after: 0.08, length: 0.3, level: 0.14 },
  ],
};
export type Cue = keyof typeof cues;

export interface SoundEngine {
  /** 0–1. */
  setVolume: (volume: number) => void;
  setAmbience: (on: boolean) => void;
  setTone: (frequency: number) => void;
  play: (cue: Cue) => void;
  /** A suspended context is silent and costs nothing. */
  setAwake: (awake: boolean) => void;
}

/** Call from a click or key press: browsers keep a context silent until then. */
export function createSoundEngine(tone: number): SoundEngine {
  const context = new AudioContext();
  const master = new GainNode(context, { gain: 0 });
  master.connect(context.destination);

  const glide = (param: AudioParam, value: number, seconds: number) => {
    param.setTargetAtTime(value, context.currentTime, seconds / 3);
  };

  let frequency = tone;
  let ambience: ReturnType<typeof createAmbience> | undefined;

  return {
    // Hearing is logarithmic, so a squared volume feels even along the slider.
    setVolume: (volume) => glide(master.gain, volume ** 2, 0.1),
    setAmbience: (on) => {
      if (on) ambience ??= createAmbience(context, master, frequency);
      if (ambience) glide(ambience.gain, on ? AMBIENCE_LEVEL : 0, on ? 4 : 1);
    },
    setTone: (next) => {
      frequency = next;
      ambience?.voices.forEach(({ param, ratio }) => glide(param, next * ratio, 5));
    },
    play: (cue) => {
      for (const { from, to, after, length, level } of cues[cue]) {
        const start = context.currentTime + after;
        const end = start + length;
        const gain = new GainNode(context, { gain: 0 });
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(level, start + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        const oscillator = new OscillatorNode(context, { frequency: from });
        oscillator.frequency.setValueAtTime(from, start);
        oscillator.frequency.exponentialRampToValueAtTime(to, end);
        oscillator.connect(gain).connect(master);
        oscillator.start(start);
        oscillator.stop(end);
      }
    },
    setAwake: (awake) => void (awake ? context.resume() : context.suspend()),
  };
}

/** A soft chord and a breath of noise behind a filter that slowly opens and closes. */
function createAmbience(context: AudioContext, output: AudioNode, tone: number) {
  const gain = new GainNode(context, { gain: 0 });
  const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: 320, Q: 0.8 });
  filter.connect(gain).connect(output);

  const tide = new OscillatorNode(context, { frequency: 0.05 });
  tide.connect(new GainNode(context, { gain: 140 })).connect(filter.frequency);
  tide.start();

  const voices = VOICES.map(({ ratio, level }) => {
    const voice = new OscillatorNode(context, { type: "triangle", frequency: tone * ratio });
    voice.connect(new GainNode(context, { gain: level })).connect(filter);
    voice.start();
    return { param: voice.frequency, ratio };
  });

  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  const noise = new AudioBufferSourceNode(context, { buffer, loop: true });
  noise.connect(new GainNode(context, { gain: 0.06 })).connect(filter);
  noise.start();

  return { gain: gain.gain, voices };
}
