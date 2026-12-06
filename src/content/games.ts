import type { ImageMetadata } from 'astro';
const shots = import.meta.glob<{ default: ImageMetadata }>('../assets/games/*.webp', { eager: true });
const img = (n: string) => shots[`../assets/games/${n}.webp`].default;
const set = (n: string, ids: number[]) => ids.map((i) => img(`${n}-${i}`));

export interface Game {
  slug: string;
  title: string;
  genre: string;
  made: string;
  tools: string[];
  pitch: string;
  points: { k: string; v: string }[];
  controls?: string;
  cover?: ImageMetadata;
  shots: ImageMetadata[];
  /** itch.io upload id of the web build. When set, the game runs inside the window. */
  embed?: number;
  video?: string;
  link?: string;
  color: string;
  /** Work still to finish. `npm run claims` lists these, and PUBLIC_ONLY_DONE=true hides them. */
  done: boolean;
}

export const games: Game[] = [
  {
    slug: 'customer-service', title: 'Customer Service', genre: 'Horror shop sim', made: '3 days', tools: ['Unity', 'C#', 'Aseprite'],
    pitch: 'Pam works the night shift. The shelves have no labels, the clock is running, and lately customers want skulls and brains.',
    points: [
      { k: 'The hook', v: 'You clear the darkness by physically spinning your mouse clockwise. No click, no button. Panic does the rest.' },
      { k: 'The loop', v: 'Normal orders test your memory of the shelves. Cursed orders send you to the vending machine, which summons monsters.' },
      { k: 'The scope', v: 'One room, one timer, two kinds of order. Small enough to finish in three days.' },
    ],
    controls: 'WASD or arrows to move, E to interact, spin the mouse to survive',
    cover: img('customer-service-cover'), shots: set('customer-service', [2, 3, 4, 1, 5]), embed: 18099714, link: 'https://nabaskarbrahma.itch.io/customer-service', color: '#d4231d', done: true,
  },
  {
    slug: 'hold-the-line', title: 'Hold The Line', genre: 'First-person operator horror', made: 'Vertical slice', tools: ['Unity', 'C#', 'Blender', 'Photoshop'],
    pitch: 'You are the night operator in Oakhaven. The fog is getting thicker, and every call you connect brings something closer.',
    points: [
      { k: 'The hook', v: 'A manual switchboard you actually operate: drag plugs, read the directory, route the voice.' },
      { k: 'The fear', v: 'You never see the threat. It arrives as a transcript, and you decide where to send it.' },
      { k: 'The scope', v: 'A slice of a larger idea, built to prove the mechanic, the mood and the lighting first.' },
    ],
    controls: 'Mouse to interact, drag to connect plugs',
    cover: img('hold-the-line-cover'), shots: set('hold-the-line', [5, 1, 2, 3, 4, 6]), video: 'Ku3urtPhr34', link: 'https://nabaskarbrahma.itch.io/hold-the-line', color: '#d4231d', done: true,
  },
  {
    slug: 'no-way-out', title: 'No Way Out', genre: 'First-person psychological horror', made: '11 days, Callidus Jam', tools: ['Unity', 'C#'],
    pitch: 'Every door you open locks behind you, forever. The jam theme was "The Odds Are Against You", so the game removes them one by one.',
    points: [
      { k: 'The hook', v: 'No backtracking. You build your own cage, one choice at a time.' },
      { k: 'The story', v: 'Told through scattered notes and a flashlight that never reaches far enough.' },
      { k: 'The length', v: 'Five to seven minutes, with one ending.' },
    ],
    controls: 'WASD to move, E to interact, F for the flashlight',
    cover: img('no-way-out-cover'), shots: set('no-way-out', [4, 2, 3, 1, 5]), embed: 15211259, link: 'https://nabaskarbrahma.itch.io/no-way-out-web', color: '#d4231d', done: true,
  },
  {
    slug: 'dealer-of-numbers', title: 'Dealer of Numbers', genre: 'Dice game, mobile vertical slice', made: 'Jam game, rebuilt', tools: ['Unity', 'URP', 'Shader Graph', 'VFX Graph'],
    pitch: 'You, the dealer, and a set of dice you should not trust. A jam game rebuilt as one slice that shows the whole job: code, art and testing.',
    points: [
      { k: 'Code', v: 'Turns run on a state machine. Dice and effects come from object pools. Odds live in ScriptableObjects, with event channels instead of singletons.' },
      { k: 'Tech art', v: 'Dissolve, hit-flash and scrolling-UV shaders, written in HLSL and again in Shader Graph. Four effects built for low overdraw on a phone. A rigged 3D dealer and a 2D sprite character.' },
      { k: 'QA', v: 'Edit Mode and Play Mode tests on every push, a written test plan, and a bug log with steps, severity and video.' },
    ],
    shots: [], color: '#d4231d', done: false,
  },
];
