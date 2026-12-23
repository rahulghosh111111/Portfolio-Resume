import type { GameId } from "./games";

/** Four bars of eight steps, looped. Notes are MIDI numbers and 0 is a rest. */
export interface Tune {
  bpm: number;
  wave: OscillatorType;
  lead: number[];
  /** One chord per bar. The first note is also the bass. */
  chords: number[][];
  /** Steps of the bar where each part plays. */
  bass: number[];
  kick: number[];
  hat: number[];
}

export const tunes: Record<GameId, Tune> = {
  // Sneaky and watchful, in A minor.
  guard: {
    bpm: 96,
    wave: "triangle",
    lead: [69, 0, 72, 0, 71, 0, 68, 0, 69, 0, 0, 76, 0, 0, 74, 0, 72, 0, 69, 0, 65, 0, 69, 0, 68, 0, 71, 0, 76, 0, 0, 0],
    chords: [[45, 57, 60, 64], [45, 57, 60, 64], [41, 57, 60, 65], [40, 56, 59, 64]],
    bass: [0, 3, 6],
    kick: [0, 4],
    hat: [2, 6],
  },
  // A light music box for remembering cards.
  pairs: {
    bpm: 104,
    wave: "sine",
    lead: [72, 0, 76, 79, 0, 76, 72, 0, 69, 0, 72, 76, 0, 72, 69, 0, 69, 0, 72, 77, 0, 76, 74, 0, 71, 0, 74, 79, 0, 77, 74, 0],
    chords: [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 59, 62, 67]],
    bass: [0, 4],
    kick: [],
    hat: [],
  },
  // Climbs a little higher each bar, like the tower.
  stack: {
    bpm: 112,
    wave: "triangle",
    lead: [65, 0, 69, 0, 72, 0, 77, 0, 70, 0, 74, 0, 77, 0, 82, 0, 72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 77, 0, 72, 0, 77, 0],
    chords: [[41, 57, 60, 65], [46, 58, 62, 65], [48, 60, 64, 67], [41, 57, 60, 65]],
    bass: [0, 2, 4, 6],
    kick: [0, 4],
    hat: [2, 6],
  },
  // Quick arcade runs in E minor.
  snake: {
    bpm: 126,
    wave: "square",
    lead: [76, 71, 67, 71, 76, 71, 79, 71, 72, 67, 64, 67, 72, 67, 76, 67, 74, 69, 66, 69, 74, 69, 78, 69, 75, 71, 66, 71, 75, 71, 78, 71],
    chords: [[40, 55, 59, 64], [48, 55, 60, 64], [50, 57, 62, 66], [47, 54, 59, 63]],
    bass: [0, 3, 4, 6],
    kick: [0, 4],
    hat: [1, 3, 5, 7],
  },
  // Fast and bright, for running.
  run: {
    bpm: 150,
    wave: "square",
    lead: [79, 0, 79, 76, 0, 76, 79, 0, 83, 0, 79, 0, 74, 0, 79, 0, 84, 0, 84, 81, 0, 81, 84, 0, 81, 79, 77, 76, 77, 0, 79, 0],
    chords: [[48, 60, 64, 67], [43, 59, 62, 67], [45, 57, 60, 64], [41, 57, 60, 65]],
    bass: [0, 1, 2, 3, 4, 5, 6, 7],
    kick: [0, 2, 4, 6],
    hat: [1, 3, 5, 7],
  },
  // Slow late-night chords for thinking.
  word: {
    bpm: 84,
    wave: "sine",
    lead: [74, 0, 77, 0, 0, 81, 79, 0, 77, 0, 74, 0, 71, 0, 0, 0, 76, 0, 79, 0, 0, 83, 81, 0, 79, 0, 76, 0, 73, 0, 0, 0],
    chords: [[50, 57, 60, 65], [43, 59, 62, 65], [48, 59, 64, 67], [45, 61, 64, 67]],
    bass: [0, 5],
    kick: [0],
    hat: [2, 6],
  },
};
