/* All sound is made in the browser, so there is nothing to download. */

import { tunes } from "./tunes";
import type { GameId } from "./games";

export type Track = GameId | "page";

export type Cue = "good" | "bad" | "win" | "lose" | "hop" | "tick";

export interface Sound {
  /** Game sounds. A higher step raises the pitch, for streaks. */
  cue: (name: Cue, step?: number) => void;
  /** True once the browser really lets sound out. */
  running: () => boolean;
  play: () => void;
  /** Fades from the current music to another. */
  setTrack: (track: Track) => void;
  pause: () => void;
  step: () => void;
  door: () => void;
  star: () => void;
  talk: () => void;
  destroy: () => void;
}

const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12);

// Four slow chords, with a melody picked from notes that fit all of them.
const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
const melody = [72, 74, 76, 79, 81, 84];
const BEAT = 60 / 76;

export function createSound(onChange: () => void): Sound {
  const audio = new AudioContext();
  audio.onstatechange = onChange;
  const output = audio.createGain();
  output.gain.value = 0.5;
  output.connect(audio.destination);
  /** Each track gets its own channel, so the old one can fade out under the new one. */
  const openChannel = (cutoff: number) => {
    const gain = audio.createGain();
    gain.gain.value = 0;
    const soften = audio.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = cutoff;
    gain.connect(soften).connect(output);
    return { gain, soften };
  };
  const fade = (gain: GainNode, to: number, seconds: number) => {
    const now = audio.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(to, now + seconds);
  };
  let track: Track = "page";
  let channel = openChannel(1700);
  const hiss = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 2;

  let playing = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let beat = 0;
  let nextBeat = 0;
  let last = 2;

  const tone = (
    note: number, at: number, length: number, volume: number, type: OscillatorType = "triangle", to: AudioNode = output,
  ) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = hertz(note);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + Math.min(0.03, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(to);
    osc.start(at);
    osc.stop(at + length + 0.05);
  };

  const pageBeat = () => {
    const music = channel.gain;
    const chord = chords[Math.floor(beat / 4) % chords.length];
    if (beat % 4 === 0) {
      tone(chord[0] - 12, nextBeat, BEAT * 3.8, 0.16, "sine", music);
      for (const note of chord) tone(note, nextBeat, BEAT * 4, 0.045, "triangle", music);
    }
    tone(chord[beat % 4] + 12, nextBeat, BEAT * 0.9, 0.05, "triangle", music);
    if (Math.random() < 0.55) {
      last = Math.max(0, Math.min(melody.length - 1, last + Math.floor(Math.random() * 3) - 1));
      tone(melody[last], nextBeat + (Math.random() < 0.3 ? BEAT / 2 : 0), BEAT * 1.4, 0.05, "square", music);
    }
    return BEAT;
  };

  const gameStep = (id: GameId) => {
    const music = channel.gain;
    const tune = tunes[id];
    const length = 30 / tune.bpm;
    const step = beat % 8;
    const chord = tune.chords[Math.floor(beat / 8) % tune.chords.length];
    const note = tune.lead[beat % tune.lead.length];
    // Square waves sound louder than smooth ones at the same level.
    if (note) tone(note, nextBeat, length * 1.6, tune.wave === "square" ? 0.05 : 0.12, tune.wave, music);
    if (step === 0) for (const n of chord.slice(1)) tone(n, nextBeat, length * 7, 0.035, "triangle", music);
    if (tune.bass.includes(step)) tone(chord[0], nextBeat, length * 0.9, 0.15, "triangle", music);
    if (tune.kick.includes(step)) tone(31, nextBeat, 0.12, 0.2, "sine", music);
    if (tune.hat.includes(step)) {
      const hat = audio.createBufferSource();
      const level = audio.createGain();
      level.gain.value = 0.07;
      hat.buffer = hiss;
      hat.connect(level).connect(music);
      hat.start(nextBeat);
    }
    return length;
  };

  const schedule = () => {
    // After a busy moment, skip ahead rather than play the missed notes at once.
    if (nextBeat < audio.currentTime) nextBeat = audio.currentTime + 0.05;
    while (nextBeat < audio.currentTime + 0.4) {
      nextBeat += track === "page" ? pageBeat() : gameStep(track);
      beat++;
    }
  };

  const effect = (make: (now: number) => void) => () => {
    if (playing && audio.state === "running") make(audio.currentTime);
  };

  return {
    running: () => playing && audio.state === "running",
    play() {
      // Asking again matters: a browser that refused before may allow it after a click.
      if (audio.state !== "running") void audio.resume();
      if (playing) return;
      playing = true;
      // Fade in, so scrolling never sets off a sudden sound.
      fade(channel.gain, 0.55, 1.5);
      nextBeat = audio.currentTime + 0.1;
      timer = setInterval(schedule, 120);
    },
    setTrack(next) {
      if (next === track) return;
      const old = channel;
      fade(old.gain, 0, 0.4);
      setTimeout(() => {
        old.gain.disconnect();
        old.soften.disconnect();
      }, 1000);
      track = next;
      channel = openChannel(next === "page" ? 1700 : 3200);
      if (playing) fade(channel.gain, 0.55, next === "page" ? 1.5 : 0.3);
      beat = 0;
      nextBeat = audio.currentTime + 0.1;
    },
    pause() {
      if (!playing) return;
      playing = false;
      clearInterval(timer);
      void audio.suspend();
    },
    step: effect((now) => tone(38 + Math.random() * 3, now, 0.06, 0.12)),
    door: effect((now) => {
      tone(60, now, 0.12, 0.14);
      tone(67, now + 0.1, 0.25, 0.14);
    }),
    star: effect((now) => [76, 79, 84, 88].forEach((n, i) => tone(n, now + i * 0.08, 0.35, 0.1))),
    talk: effect((now) => [64, 67, 65].forEach((n, i) => tone(n + 5, now + i * 0.07, 0.07, 0.06, "square"))),
    cue(name, step = 0) {
      if (!playing || audio.state !== "running") return;
      const now = audio.currentTime;
      const run = (notes: number[], gap: number, length: number, volume: number, type?: OscillatorType) =>
        notes.forEach((n, i) => tone(n, now + i * gap, length, volume, type));
      const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19];
      const up = scale[Math.min(step, scale.length - 1)];
      if (name === "good") run([72 + up, 79 + up], 0.06, 0.16, 0.13);
      if (name === "bad") run([50, 44], 0.09, 0.22, 0.14, "sawtooth");
      if (name === "win") run([72, 76, 79, 84, 79, 84, 88], 0.11, 0.35, 0.13);
      if (name === "lose") run([67, 63, 60, 55], 0.16, 0.35, 0.13);
      if (name === "hop") run([60, 67], 0.04, 0.08, 0.09);
      if (name === "tick") run([64], 0, 0.06, 0.09);
    },
    destroy() {
      audio.onstatechange = null;
      clearInterval(timer);
      void audio.close();
    },
  };
}
