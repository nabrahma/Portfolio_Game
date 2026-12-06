// The soundtrack, written as data: bedroom lofi, six songs. The engine performs it live, so there are no audio files.

export interface Chord { bass: number; notes: number[] }
/** step (0 to 63 across four bars), midi note, length in steps */
export type Note = [step: number, midi: number, len: number];
export type Voice = 'guitar' | 'piano' | 'rhodes' | 'bell' | 'ooh' | 'chip';
/** I = intro, A = verse, B = hook, C = breakdown, O = outro. Four bars each. */
export type Section = 'I' | 'A' | 'B' | 'C' | 'O';
export interface Song {
  title: string; mood: string; bpm: number; swing: number; color: string; air: 'vinyl' | 'rain';
  chords: Chord[];
  /** Who plays the chords, and the picking pattern: which chord note falls on which 16th (-1 rests). */
  hands: Voice; pick: number[];
  lead: Voice; hooks: [Note[], Note[]];
  kick: string; snare: string; hat: string; bass: string;
  form: Section[];
}

const c = (bass: number, ...notes: number[]): Chord => ({ bass, notes });
const _ = -1;
const roll = [0, _, 2, _, 3, _, 1, _, 2, _, 3, _, 1, _, 2, _];
const sway = [0, _, _, 1, _, _, 2, _, 3, _, _, 2, _, _, 1, _];
const drip = [0, _, 1, 2, _, 3, _, 2, 0, _, 1, 3, _, 2, _, 1];
const form: Section[] = ['I', 'A', 'A', 'B', 'B', 'C', 'A', 'B', 'B', 'O'];

export const songs: Song[] = [
  {
    title: '3am, still compiling', mood: 'guitar, tape hiss, no sleep', bpm: 74, swing: 0.2, color: '#8fe03a', air: 'vinyl', hands: 'guitar', pick: roll, lead: 'ooh',
    chords: [c(41, 53, 57, 60, 64), c(43, 55, 59, 62, 64), c(40, 52, 55, 59, 62), c(33, 57, 60, 64, 67)],
    hooks: [
      [[0, 76, 3], [4, 74, 2], [6, 72, 6], [18, 74, 2], [20, 76, 3], [24, 79, 6], [32, 79, 3], [36, 76, 2], [38, 74, 6], [48, 72, 3], [52, 74, 2], [54, 76, 8]],
      [[0, 81, 4], [4, 79, 3], [8, 76, 6], [16, 74, 2], [18, 76, 2], [20, 74, 4], [26, 71, 4], [32, 67, 3], [36, 71, 3], [40, 74, 6], [48, 72, 10]],
    ],
    kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', bass: 'r......r..f.....', form,
  },
  {
    title: 'save point', mood: 'felt piano, warm light', bpm: 70, swing: 0.16, color: '#ffd23f', air: 'vinyl', hands: 'piano', pick: sway, lead: 'bell',
    chords: [c(38, 57, 61, 66, 69), c(37, 56, 59, 64, 68), c(30, 57, 61, 64, 69), c(28, 56, 59, 66, 68)],
    hooks: [
      [[0, 73, 4], [6, 76, 2], [8, 78, 6], [16, 76, 3], [20, 73, 2], [22, 71, 6], [32, 69, 3], [36, 71, 2], [38, 73, 6], [48, 71, 10]],
      [[0, 78, 3], [4, 81, 3], [8, 80, 2], [10, 78, 5], [16, 80, 3], [20, 76, 8], [32, 73, 3], [36, 76, 3], [40, 78, 6], [48, 76, 4], [54, 71, 8]],
    ],
    kick: 'x.........x.....', snare: '....x.......x...', hat: 'x...x.x.x...x.x.', bass: 'r.........r.....', form,
  },
  {
    title: 'rain on the window seat', mood: 'rhodes and actual rain', bpm: 68, swing: 0.22, color: '#53c3ea', air: 'rain', hands: 'rhodes', pick: sway, lead: 'guitar',
    chords: [c(36, 52, 55, 59, 64), c(40, 55, 59, 62, 67), c(41, 57, 60, 64, 69), c(41, 56, 60, 62, 68)],
    hooks: [
      [[0, 76, 4], [4, 79, 4], [8, 83, 6], [16, 83, 2], [18, 79, 4], [24, 74, 6], [32, 76, 4], [36, 72, 4], [40, 69, 6], [48, 68, 4], [52, 72, 4], [56, 74, 6]],
      [[0, 72, 2], [2, 74, 2], [4, 76, 8], [16, 79, 6], [24, 76, 6], [32, 81, 4], [36, 79, 2], [38, 76, 8], [48, 80, 4], [52, 79, 2], [54, 77, 2], [56, 74, 7]],
    ],
    kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.xxx.x.x.x.', bass: 'r.....r...f.....', form,
  },
  {
    title: 'monstera', mood: 'late night jazz chords', bpm: 78, swing: 0.18, color: '#35ad1c', air: 'vinyl', hands: 'rhodes', pick: [0, _, _, _, 2, _, 3, _, _, 1, _, _, 3, _, 2, _], lead: 'bell',
    chords: [c(41, 56, 60, 63, 67), c(34, 56, 60, 62, 67), c(39, 55, 58, 62, 65), c(36, 51, 58, 62, 67)],
    hooks: [
      [[0, 75, 3], [4, 72, 2], [6, 70, 2], [10, 67, 4], [18, 68, 2], [20, 70, 2], [22, 72, 4], [28, 74, 3], [32, 70, 6], [40, 67, 2], [42, 70, 2], [44, 74, 4], [48, 72, 8]],
      [[0, 79, 4], [6, 77, 2], [8, 75, 6], [16, 74, 3], [20, 72, 3], [24, 70, 6], [32, 67, 3], [36, 70, 3], [40, 74, 6], [48, 75, 3], [52, 74, 2], [54, 72, 8]],
    ],
    kick: 'x......x..x.....', snare: '....x.......x..x', hat: 'x.x.x.xxx.x.x.x.', bass: 'r.......f.r..o..', form,
  },
  {
    title: 'lonely kitchen light', mood: 'fingerpicked, a bit sad', bpm: 72, swing: 0.2, color: '#ff7a14', air: 'rain', hands: 'guitar', pick: drip, lead: 'piano',
    chords: [c(34, 53, 57, 62, 65), c(36, 55, 57, 60, 64), c(33, 55, 60, 64, 67), c(38, 53, 57, 60, 65)],
    hooks: [
      [[0, 74, 3], [4, 77, 3], [8, 81, 6], [16, 79, 3], [20, 76, 3], [24, 72, 6], [32, 76, 3], [36, 72, 3], [40, 69, 6], [48, 69, 2], [50, 72, 2], [52, 74, 9]],
      [[0, 69, 2], [2, 70, 2], [4, 74, 8], [16, 76, 3], [20, 74, 2], [22, 72, 8], [32, 72, 3], [36, 69, 3], [40, 67, 6], [48, 69, 10]],
    ],
    kick: 'x.......x.x.....', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'r.......r.f.....', form,
  },
  {
    title: 'one more level', mood: 'hopeful, slightly 8-bit', bpm: 82, swing: 0.14, color: '#ff6fae', air: 'vinyl', hands: 'piano', pick: roll, lead: 'chip',
    chords: [c(36, 55, 59, 64, 67), c(38, 57, 62, 66, 69), c(35, 54, 57, 62, 66), c(28, 55, 59, 62, 67)],
    hooks: [
      [[0, 79, 2], [2, 78, 2], [4, 74, 4], [10, 71, 2], [12, 74, 4], [16, 76, 2], [18, 74, 2], [20, 69, 6], [28, 71, 4], [32, 74, 3], [36, 78, 3], [40, 81, 2], [42, 78, 5], [48, 79, 3], [52, 76, 2], [54, 74, 2], [56, 71, 6]],
      [[0, 83, 4], [4, 81, 2], [6, 79, 6], [16, 78, 4], [20, 76, 2], [22, 74, 6], [32, 71, 3], [36, 74, 3], [40, 78, 6], [48, 76, 12]],
    ],
    kick: 'x..x....x.x.....', snare: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.', bass: 'r..r....o.r.....', form,
  },
];
