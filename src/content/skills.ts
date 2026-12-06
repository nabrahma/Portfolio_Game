// The skill graph. Plain data with no imports, so scripts/claims.mjs can read it too.
//
// `done` is the private, honest status. The site shows every skill either way, because it was
// built ahead of the roadmap. Flip `done` to true when the proof exists.
//   npm run claims            lists what the site says that isn't true yet
//   PUBLIC_ONLY_DONE=true     builds the site with only the finished ones

export type Track = 'code' | 'art' | 'qa';
export interface Skill { id: string; track: Track; name: string; proof: string; done: boolean; from?: string[] }

export const tracks: Record<Track, { label: string; color: string; line: string }> = {
  code: { label: 'Programming', color: '#b9b5b0', line: 'Systems that stay readable after the jam ends.' },
  art: { label: 'Technical art', color: '#e0473f', line: 'The bridge between what artists want and what a phone can draw.' },
  qa: { label: 'QA', color: '#efece7', line: 'Breaking things on purpose, then writing down how.' },
};

export const skills: Skill[] = [
  { id: 'unity', track: 'code', name: 'Unity and C#', proof: 'Three released games on itch.io.', done: true },
  { id: 'math', track: 'code', name: 'Game math', proof: 'Vectors, trigonometry, interpolation and transforms, worked through in Unity.', done: false, from: ['unity'] },
  { id: 'patterns', track: 'code', name: 'Design patterns', proof: 'State, Observer, Command and Object Pool in Dealer of Numbers.', done: false, from: ['unity'] },
  { id: 'so', track: 'code', name: 'ScriptableObjects', proof: 'Game data and event channels live in assets, not singletons.', done: false, from: ['patterns'] },
  { id: 'dsa', track: 'code', name: 'Data structures', proof: 'Daily practice, plus GameCode: a judge I built for engine problems.', done: false, from: ['math'] },
  { id: 'cpp', track: 'code', name: 'C++', proof: 'Classes, templates and smart pointers, for Unreal and engine work.', done: false, from: ['dsa'] },
  { id: 'gl', track: 'code', name: 'Graphics programming', proof: 'OpenGL basics and a custom Unity render pipeline.', done: false, from: ['cpp', 'math'] },

  { id: 'blender', track: 'art', name: 'Blender', proof: 'Nineteen finished scenes: modelling, lighting and compositing.', done: true },
  { id: 'python', track: 'art', name: 'Artist tools in Python', proof: 'RealWorn, RealDust, RealIndex and Swayfield.', done: true, from: ['blender'] },
  { id: 'hlsl', track: 'art', name: 'HLSL shaders', proof: 'The PS2 look in PS2CC, running in Unity.', done: true },
  { id: 'sg', track: 'art', name: 'Shader Graph', proof: 'Dissolve, hit-flash and scrolling UV, by hand and as URP graphs.', done: false, from: ['hlsl'] },
  { id: 'vfx', track: 'art', name: 'Particles and VFX Graph', proof: 'Hit, pickup, fire and ambient effects that hold up on a budget phone.', done: false, from: ['sg'] },
  { id: 'light', track: 'art', name: 'URP lighting', proof: 'Baked lightmaps, probes and post-processing.', done: false, from: ['blender'] },
  { id: 'rig', track: 'art', name: 'Rigging and skinning', proof: 'Characters rigged in Blender and Maya, animated in Unity.', done: false, from: ['blender'] },
  { id: 'sprite', track: 'art', name: '2D rigging', proof: 'A sprite character with idle and attack animations.', done: false, from: ['rig'] },
  { id: 'anim', track: 'art', name: 'Animator and blend trees', proof: 'State machines driven by gameplay parameters.', done: false, from: ['rig'] },
  { id: 'maya', track: 'art', name: 'Maya Python', proof: 'A batch FBX exporter for artists.', done: false, from: ['python'] },
  { id: 'niagara', track: 'art', name: 'Unreal and Niagara', proof: 'A master material with instances, and a Niagara effect in UE5.', done: false, from: ['vfx'] },
  { id: 'houdini', track: 'art', name: 'Houdini', proof: 'A procedural asset brought into engine.', done: false, from: ['maya'] },

  { id: 'plans', track: 'qa', name: 'Test plans', proof: 'Written from the design, following ISTQB Foundation methods.', done: false },
  { id: 'bugs', track: 'qa', name: 'Bug reports', proof: 'Steps, expected, actual, severity, video. Try the Bug Hunt app.', done: false, from: ['plans'] },
  { id: 'ci', track: 'qa', name: 'CI pipelines', proof: 'RealWorn, RealDust and this site run tests on every push.', done: true },
  { id: 'utf', track: 'qa', name: 'Unity Test Framework', proof: 'Edit Mode and Play Mode tests on game logic, run by GameCI.', done: false, from: ['ci', 'plans'] },
  { id: 'alt', track: 'qa', name: 'Device automation', proof: 'AltTester plays the menu and a round on Android.', done: false, from: ['utf'] },
  { id: 'prof', track: 'qa', name: 'Profiling', proof: 'Draw calls, texture memory and frame time, before and after.', done: false, from: ['bugs'] },
  { id: 'p4', track: 'qa', name: 'Git and Perforce', proof: 'Branches when you can, file locks when you must.', done: false, from: ['ci'] },
  { id: 'atlas', track: 'qa', name: 'Atlases and compression', proof: 'TexturePacker, ASTC and mipmaps.', done: false, from: ['prof'] },
];
