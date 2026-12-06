// The soundtrack, written as data: six sad, slow, bedroom songs. The engine performs them live, so there are no audio files.

/** A bass note, then five guitar notes from low to high. */
export interface Chord { bass: number; notes: number[] }
/** step (0 to 63 across four bars), midi note, length in steps */
export type Note = [step: number, midi: number, len: number];
export type Voice = 'guitar' | 'piano' | 'rhodes' | 'ooh';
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
// thumb on the low strings, fingers on the high ones
const travis = [0, _, 3, _, 1, _, 4, _, 0, _, 3, _, 1, _, 2, _];
const fall = [0, _, 4, _, 3, _, 2, _, 1, _, 3, _, 2, _, _, _];
const slow = [0, _, _, _, 2, _, 3, _, 4, _, _, _, 3, _, _, _];
const form: Section[] = ['I', 'I', 'A', 'A', 'B', 'B', 'C', 'A', 'B', 'B', 'O'];

export const songs: Song[] = [
  {
    // Am7  Fmaj7  C/E  Em7
    title: 'fridge light', mood: 'nothing in it, looked anyway', bpm: 68, swing: 0.18, color: '#d4231d', air: 'vinyl', hands: 'guitar', pick: travis, lead: 'ooh',
    chords: [c(33, 45, 52, 55, 60, 64), c(29, 41, 48, 57, 60, 64), c(28, 40, 48, 55, 60, 64), c(28, 40, 47, 55, 59, 62)],
    hooks: [[[4, 64, 4], [8, 62, 2], [10, 60, 10], [36, 64, 3], [40, 62, 2], [42, 59, 12]], [[0, 69, 6], [8, 67, 4], [12, 64, 10], [32, 67, 5], [38, 64, 4], [44, 62, 4], [50, 59, 12]]],
    kick: 'x.........x.....', snare: '........x.......', hat: 'x...x...x...x.x.', bass: 'r.........r.....', form,
  },
  {
    // Em9  Cmaj7  G/B  Dsus2
    title: 'restroom mirror', mood: 'water running, 2am', bpm: 64, swing: 0.16, color: '#b4b1ad', air: 'rain', hands: 'guitar', pick: fall, lead: 'piano',
    chords: [c(28, 40, 47, 54, 55, 59), c(36, 48, 52, 55, 59, 64), c(35, 47, 50, 55, 59, 62), c(38, 50, 57, 62, 64, 66)],
    hooks: [[[0, 71, 8], [10, 67, 6], [16, 64, 12], [32, 67, 6], [40, 66, 4], [44, 62, 4], [48, 64, 14]], [[4, 74, 4], [8, 71, 8], [20, 67, 4], [24, 64, 8], [36, 62, 4], [40, 59, 8], [52, 57, 10]]],
    kick: 'x...............', snare: '........x.......', hat: '....x.......x...', bass: 'r...............', form,
  },
  {
    // F#m7  Dmaj7  A/C#  Esus
    title: 'unsent', mood: 'typed it, deleted it', bpm: 72, swing: 0.2, color: '#8f8c89', air: 'vinyl', hands: 'guitar', pick: travis, lead: 'ooh',
    chords: [c(30, 42, 49, 52, 57, 64), c(38, 50, 54, 57, 61, 66), c(37, 49, 52, 57, 61, 64), c(28, 40, 47, 52, 57, 59)],
    hooks: [[[0, 66, 5], [6, 64, 2], [8, 61, 10], [24, 64, 8], [32, 61, 6], [40, 59, 4], [44, 57, 18]], [[4, 69, 4], [8, 68, 4], [12, 66, 8], [24, 64, 6], [32, 64, 4], [36, 61, 8], [48, 59, 14]]],
    kick: 'x......x........', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.', bass: 'r......r........', form,
  },
  {
    // Dm9  Bbmaj7  Fmaj7/A  C
    title: 'last bus home', mood: 'window seat, no one awake', bpm: 62, swing: 0.14, color: '#d6d3ce', air: 'rain', hands: 'piano', pick: slow, lead: 'guitar',
    chords: [c(38, 50, 57, 60, 64, 65), c(34, 46, 53, 57, 62, 65), c(33, 45, 53, 57, 60, 64), c(36, 48, 55, 60, 62, 64)],
    hooks: [[[0, 69, 6], [8, 67, 4], [12, 65, 14], [32, 64, 6], [40, 60, 8], [50, 62, 12]], [[4, 72, 6], [12, 69, 10], [26, 65, 6], [34, 67, 6], [42, 64, 6], [50, 60, 12]]],
    kick: 'x.........x.....', snare: '........x.......', hat: '....x.......x...', bass: 'r.........r.....', form,
  },
  {
    // Cm9  Abmaj7  Eb/G  Bbsus
    title: "nobody's online", mood: 'green dot, then grey', bpm: 66, swing: 0.18, color: '#6d6a68', air: 'vinyl', hands: 'rhodes', pick: slow, lead: 'ooh',
    chords: [c(36, 48, 55, 58, 62, 63), c(32, 44, 51, 55, 60, 63), c(31, 43, 51, 55, 58, 63), c(34, 46, 53, 56, 60, 63)],
    hooks: [[[0, 67, 8], [10, 63, 6], [18, 62, 12], [34, 63, 6], [42, 60, 6], [50, 58, 12]], [[4, 70, 4], [8, 67, 10], [22, 65, 4], [26, 63, 8], [36, 62, 6], [44, 60, 18]]],
    kick: 'x......x..x.....', snare: '........x.......', hat: 'x...x...x...x...', bass: 'r......r........', form,
  },
  {
    // Bm7  Gmaj7  D/F#  A
    title: 'feels bad, man', mood: 'him, mostly', bpm: 70, swing: 0.2, color: '#6d8f5c', air: 'rain', hands: 'guitar', pick: fall, lead: 'piano',
    chords: [c(35, 47, 54, 57, 62, 66), c(31, 43, 50, 54, 59, 66), c(30, 42, 50, 57, 62, 66), c(33, 45, 52, 57, 61, 64)],
    hooks: [[[0, 66, 4], [6, 64, 2], [8, 62, 10], [22, 59, 8], [32, 62, 4], [36, 61, 4], [40, 57, 8], [50, 59, 12]], [[0, 71, 6], [8, 69, 4], [12, 66, 10], [32, 69, 4], [36, 66, 6], [44, 64, 4], [48, 61, 14]]],
    kick: 'x.........x.....', snare: '........x.......', hat: 'x...x.x.x...x...', bass: 'r.........r.....', form,
  },
];
