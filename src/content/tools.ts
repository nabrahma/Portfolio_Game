import type { ImageMetadata } from 'astro';
const pics = import.meta.glob<{ default: ImageMetadata }>('../assets/tools/*.webp', { eager: true });
const cards = import.meta.glob<{ default: ImageMetadata }>('../assets/tools/*.svg', { eager: true });
const pic = (n: string) => pics[`../assets/tools/${n}.webp`].default;
const card = (n: string) => cards[`../assets/tools/card-${n}.svg`].default.src;

export interface Tool {
  slug: string; name: string; line: string; what: string; points: string[]; stack: string[]; link: string;
  /** Animated pixel-art card, drawn for the GitHub profile. */
  card?: string;
  /** A before and after pair gets a drag slider. */
  compare?: { before: ImageMetadata; after: ImageMetadata; alt: string };
  shots?: { src: ImageMetadata; alt: string }[];
}

export const tools: Tool[] = [
  {
    slug: 'ps2cc', name: 'PS2CC', line: 'PlayStation 2 characters, made with sliders, straight into Unity.',
    what: 'A Windows desktop character creator built on MakeHuman. It exports a Humanoid-ready FBX in one click.',
    points: ['Budgets as a feature: three quality profiles from 12k to 30k triangles, with a live meter for triangles, textures, bones and blendshapes.', 'Over 500 garments that refit to any body and hide the skin underneath.', 'A Unity side with its own ShaderLab and HLSL for the PS2 look.'],
    stack: ['TypeScript', 'Go', 'C#', 'HLSL'], link: 'https://github.com/nabrahma/CCPS2', card: card('ps2cc'),
    shots: [{ src: pic('ccps2_brows'), alt: 'PS2CC editor: a face in the viewport with the eyebrow brush panel open.' }, { src: pic('ps2cc_flashlight'), alt: 'A PS2CC character lit by a flashlight in a dark room.' }],
  },
  {
    slug: 'realdust', name: 'RealDust', line: 'Dust for Blender, driven by one Dustiness and one Age.',
    what: 'Adds the feeling that time has passed: film on every top face, grains near the camera, motes in the light.',
    points: ['One mask formula feeds both the shader and the particle scatter, so specks never float over clean areas.', 'Six dust types, and an Age you can keyframe.', 'Never edits your own nodes.'],
    stack: ['Python', 'Geometry Nodes', 'GitHub Actions'], link: 'https://github.com/nabrahma/RealDust', card: card('realdust'),
    compare: { before: pic('dust_before_wide'), after: pic('dust_abandoned_wide'), alt: 'The same attic, new on the left and abandoned on the right.' },
  },
  {
    slug: 'realworn', name: 'RealWorn', line: 'Paint wear onto anything, with no node editing.',
    what: 'Click Setup, load texture sets, paint. It builds the node tree you would have built by hand, and Remove puts your material back exactly.',
    points: ['Seven layer kinds: variation, paint, reveal, decals, edge wear, dirt and puddles.', 'Everything mixes into one Principled BSDF with one shared bump height.', 'Ships with grunges, alphas and decals generated from code.'],
    stack: ['Python', 'Shader nodes', 'Automated tests'], link: 'https://github.com/nabrahma/RealWorn', card: card('realworn'),
  },
  {
    slug: 'swayfield', name: 'Swayfield', line: 'One-click grass, with wind you can direct.',
    what: 'Select a mesh, click Add Grass, press play. Gusts race across the field and blades glow where they bend.',
    points: ['Eight wind types, plus vortex, blast, trample and shelter effectors.', 'Optimised Mode keeps big fields interactive: density subset, culling and distance bands.', 'Opens and renders on machines without the add-on.'],
    stack: ['Python', 'Geometry Nodes', 'Render tests'], link: 'https://github.com/nabrahma/Swayfield', card: card('swayfield'),
  },
  {
    slug: 'realindex', name: 'RealIndex', line: 'Drop a download in a folder. It shows up in Blender.',
    what: 'Turns one folder into a living asset library: models, textures and HDRIs convert themselves in the background.',
    points: ['Conversion runs in background Blender processes, so the editor never freezes.', 'Recognises ambientCG, Poly Haven and Sketchfab downloads, zipped or not.', 'Your files are never modified, and every move can be undone.'],
    stack: ['Python', 'Pipeline', 'Automated tests'], link: 'https://github.com/nabrahma/RealIndex', card: card('realindex'),
  },
  {
    slug: 'gamecode', name: 'GameCode', line: 'LeetCode for game developers.',
    what: 'An open-source practice judge where every problem is a real engine system: math, AI, physics, pathfinding.',
    points: ['Runs C++, C#, Lua and GDScript in sandboxed containers.', 'Every problem comes with an editorial on the engine concept behind it.'],
    stack: ['Go', 'TypeScript', 'Docker'], link: 'https://github.com/nabrahma/Game-Code',
  },
  {
    slug: 'standard-assets', name: 'Standard Assets for Unity 6', line: 'The old controllers, brought back to life.',
    what: 'A cleaned-up port of Unity Standard Assets: first person, third person and car controllers, with the original feel and none of the deprecated calls.',
    points: ['Deprecated APIs replaced, dead modules removed.', 'Includes interactors, vehicle enter and exit, and a demo scene.'],
    stack: ['C#', 'Unity 6'], link: 'https://github.com/nabrahma/Unity-Standard-Assets',
  },
];
