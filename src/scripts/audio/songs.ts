// The soundtrack, written as data. The engine plays it live, so there are no audio files to download.

export interface Chord { bass: number; notes: number[]; at?: number }
export type Note = [step: number, midi: number, len: number];
export interface Bar { chords: Chord[]; lead: Note[] }
export interface Song {
  title: string; mood: string; bpm: number; swing: number; color: string;
  kit: 'lofi' | 'disco' | 'chip';
  /** 16 steps: x = hit, o = open or octave, r = root, f = fifth. */
  kick: string; snare: string; hat: string; comp: string; bass: string;
  bars: Bar[];
}

const c = (bass: number, ...notes: number[]): Chord => ({ bass, notes });
const b = (chord: Chord | Chord[], lead: Note[] = []): Bar => ({ chords: Array.isArray(chord) ? chord : [chord], lead });

const F9 = c(41, 56, 60, 63, 67), Bb13 = c(34, 56, 60, 62, 67), Eb9 = c(39, 55, 58, 62, 65), C9 = c(36, 51, 58, 62, 67);
const Ab7 = c(32, 55, 60, 63, 67), G7 = c(31, 53, 59, 63, 67), Bbs = c(34, 53, 56, 60, 63);

const Db9 = c(37, 53, 56, 60, 63), C7 = c(36, 52, 58, 63, 67), Fm9 = c(41, 51, 56, 60, 67), Ebm = c(39, 54, 58, 61, 65), Ab13: Chord = { ...c(44, 54, 58, 60, 65), at: 8 };

const Am = c(33, 57, 60, 64, 69), F = c(29, 53, 57, 60, 65), Cc = c(36, 55, 60, 64, 67), G = c(31, 55, 59, 62, 67), Dm = c(38, 53, 57, 62, 65), E = c(28, 52, 56, 59, 64);

export const songs: Song[] = [
  {
    title: 'Monstera', mood: 'Late night, window open', bpm: 79, swing: 0.16, color: '#6ccb3f', kit: 'lofi',
    kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x.x.x.xxx.x.x.x.', comp: 'x.....x...x.....', bass: 'r.......f.r..o..',
    bars: [
      b(F9), b(Bb13), b(Eb9), b(C9), b(Ab7), b(G7), b(C9), b(Bbs),
      b(F9, [[0, 75, 3], [4, 72, 2], [6, 70, 2], [10, 67, 4]]), b(Bb13, [[2, 68, 2], [4, 70, 2], [6, 72, 4], [12, 74, 3]]),
      b(Eb9, [[0, 70, 6], [8, 67, 2], [10, 70, 2], [12, 74, 4]]), b(C9, [[0, 72, 8]]),
      b(Ab7, [[0, 75, 3], [4, 79, 3], [8, 77, 2], [10, 75, 2], [12, 72, 3]]), b(G7, [[2, 71, 2], [4, 74, 2], [6, 75, 4], [12, 71, 4]]),
      b(C9, [[0, 72, 4], [6, 70, 2], [8, 67, 6]]), b(Bbs, [[4, 65, 2], [6, 67, 2], [8, 68, 2], [10, 70, 4]]),
    ],
  },
  {
    title: 'Step Inside', mood: 'City lights, 1984', bpm: 106, swing: 0.06, color: '#f0438f', kit: 'disco',
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'xxo.xxo.xxo.xxo.', comp: '..x..x....x..x..', bass: 'r..o..r.r.o.f.o.',
    bars: [
      b(Db9), b(C7), b(Fm9), b([Ebm, Ab13]),
      b(Db9, [[0, 72, 2], [3, 75, 2], [6, 77, 4], [11, 75, 1], [12, 72, 3]]), b(C7, [[0, 70, 2], [3, 72, 3], [8, 67, 4], [14, 68, 2]]),
      b(Fm9, [[0, 68, 3], [4, 72, 3], [8, 75, 2], [10, 77, 2], [12, 80, 4]]), b([Ebm, Ab13], [[0, 77, 4], [6, 75, 2], [8, 72, 2], [10, 70, 2], [12, 68, 3]]),
      b(Db9, [[0, 80, 3], [4, 77, 3], [8, 75, 6]]), b(C7, [[0, 76, 3], [4, 72, 3], [8, 70, 2], [10, 67, 4]]),
      b(Fm9, [[0, 68, 2], [2, 70, 2], [4, 72, 4], [10, 75, 2], [12, 72, 4]]), b([Ebm, Ab13], [[0, 70, 6], [8, 68, 8]]),
    ],
  },
  {
    title: 'Boss Loading', mood: 'Four hours to the jam deadline', bpm: 140, swing: 0, color: '#f6b631', kit: 'chip',
    kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.xxx.xxx.xxx.xx', comp: 'xxxxxxxxxxxxxxxx', bass: 'r.r.o.r.r.r.o.f.',
    bars: [
      b(Am, [[0, 81, 2], [2, 84, 2], [4, 88, 4], [10, 86, 2], [12, 84, 2], [14, 83, 2]]), b(F, [[0, 84, 4], [4, 81, 4], [10, 77, 2], [12, 81, 4]]),
      b(Cc, [[0, 79, 2], [2, 84, 2], [4, 88, 4], [10, 91, 2], [12, 88, 4]]), b(G, [[0, 86, 4], [4, 83, 4], [8, 79, 8]]),
      b(Am, [[0, 81, 2], [2, 84, 2], [4, 88, 6], [12, 89, 2], [14, 91, 2]]), b(F, [[0, 93, 4], [4, 89, 4], [8, 84, 8]]),
      b(Dm, [[0, 86, 2], [2, 89, 2], [4, 93, 4], [8, 91, 2], [10, 89, 2], [12, 86, 4]]), b(E, [[0, 88, 4], [4, 83, 4], [8, 80, 4], [12, 76, 4]]),
      b(Am), b(F), b(Cc), b(G),
    ],
  },
];
