// The programs on the desktop. `w` and `h` are the opening size in pixels.
import { C } from '@/art/lib';

const K = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const sh = (d: string) => `<path d="${d}" transform="translate(4 4)" fill="${C.ink}"/>`;

export interface App { id: string; name: string; title: string; color: string; w: number; h: number; icon: string }

export const apps: App[] = [
  {
    id: 'about', name: 'Player card', title: 'player_card', color: '#cfcbc6', w: 780, h: 650,
    icon: `${sh('M8 14h48v38H8z')}<rect x="8" y="14" width="48" height="38" fill="${C.paper}" ${K}/><rect x="8" y="14" width="48" height="9" fill="${C.yellow}" ${K}/><path d="M16 45c0-12 18-12 18 0z" fill="${C.orange}" ${K}/><circle cx="25" cy="33" r="6" fill="${C.orange}" ${K}/><path d="M39 32h11M39 39h11M39 45h7" ${K}/>`,
  },
  {
    id: 'games', name: 'Games', title: 'games', color: '#cfcbc6', w: 1020, h: 740,
    icon: `${sh('M12 8h40l4 8v40H8V16z')}<path d="M12 8h40l4 8v40H8V16z" fill="${C.grey}" ${K}/><rect x="15" y="14" width="34" height="28" fill="${C.red}" ${K}/><path d="M27 20l14 8-14 8z" fill="${C.yellow}" ${K}/><path d="M20 56v-8h24v8M26 48v8M32 48v8M38 48v8" fill="${C.soot}" ${K}/>`,
  },
  {
    id: 'arcade', name: 'Arcade', title: 'arcade', color: '#cfcbc6', w: 720, h: 620,
    icon: `${sh('M16 6h32v52H16z')}<rect x="16" y="6" width="32" height="52" rx="4" fill="${C.paper}" ${K}/><rect x="22" y="12" width="20" height="17" fill="${C.ink}"/><path d="M22 42h10M27 37v10" ${K}/><circle cx="38" cy="46" r="3.500" fill="${C.red}" ${K}/><circle cx="43" cy="38" r="3.500" fill="${C.red}" ${K}/>`,
  },
  {
    id: 'renders', name: '3D art', title: '3d_art', color: '#cfcbc6', w: 980, h: 720,
    icon: `${sh('M32 6l24 13v26L32 58 8 45V19z')}<path d="M32 6l24 13-24 13L8 19z" fill="${C.yellow}" ${K}/><path d="M8 19l24 13v26L8 45z" fill="${C.orange}" ${K}/><path d="M56 19L32 32v26l24-13z" fill="${C.rust}" ${K}/><circle cx="20" cy="37" r="4" fill="${C.ink}"/><circle cx="44" cy="37" r="4" fill="${C.ink}"/>`,
  },
  {
    id: 'tools', name: 'Tools', title: 'tools', color: '#cfcbc6', w: 960, h: 720,
    icon: `${sh('M8 24h48v30H8z')}<path d="M22 24v-9q0-5 5-5h10q5 0 5 5v9" fill="none" stroke="${C.ink}" stroke-width="8"/><path d="M22 24v-9q0-5 5-5h10q5 0 5 5v9" fill="none" stroke="${C.bone}" stroke-width="3"/><rect x="8" y="22" width="48" height="32" rx="3" fill="${C.teal}" ${K}/><path d="M8 35h48" ${K}/><rect x="27" y="30" width="10" height="11" fill="${C.yellow}" ${K}/>`,
  },
  {
    id: 'shaders', name: 'Shader lab', title: 'shader_lab', color: '#cfcbc6', w: 920, h: 620,
    icon: `<circle cx="36" cy="36" r="25" fill="${C.ink}"/><circle cx="32" cy="32" r="25" fill="${C.pink}" ${K}/><path d="M32 7a25 25 0 0 1 0 50c14-10 14-40 0-50z" fill="${C.magenta}"/><path d="M9 24q12 8 23 0t23 0M7 33q13 8 25 0t25 0M9 42q12 8 23 0t23 0" fill="none" stroke="${C.ink}" stroke-width="2.500"/><circle cx="22" cy="18" r="5" fill="#fff"/><circle cx="32" cy="32" r="25" fill="none" ${K}/>`,
  },
  {
    id: 'vfx', name: 'VFX lab', title: 'vfx_lab', color: '#cfcbc6', w: 920, h: 620,
    icon: `${sh('M32 3l7 17 18-6-10 16 14 11-18 2 2 18-14-11-13 11 1-18-18-2 14-11L5 14l19 6z')}<path d="M32 3l7 17 18-6-10 16 14 11-18 2 2 18-14-11-13 11 1-18-18-2 14-11L5 14l19 6z" fill="${C.orange}" ${K}/><path d="M32 17l4 10 9-2-5 8 7 6-9 1 1 9-7-6-7 6 1-9-9-1 7-6-5-8 9 2z" fill="${C.yellow}" ${K}/>`,
  },
  {
    id: 'skills', name: 'Skill graph', title: 'skill_graph', color: '#cfcbc6', w: 1100, h: 700,
    icon: `<path d="M18 18C36 18 28 46 46 46M18 18h28" fill="none" stroke="${C.ink}" stroke-width="7"/><path d="M18 18C36 18 28 46 46 46M18 18h28" fill="none" stroke="${C.leaf3}" stroke-width="3"/><rect x="6" y="9" width="22" height="19" fill="${C.peri}" ${K}/><rect x="38" y="9" width="20" height="18" fill="${C.pink}" ${K}/><rect x="36" y="37" width="22" height="19" fill="${C.leaf3}" ${K}/><path d="M6 15h22M38 15h20M36 43h22" ${K}/>`,
  },
  {
    id: 'bugs', name: 'Bug hunt', title: 'bug_hunt', color: '#cfcbc6', w: 980, h: 640,
    icon: `<path d="M12 22l10 6M10 38h12M13 54l9-8M52 22l-10 6M54 38H42M51 54l-9-8M25 14l-5-8M39 14l5-8" ${K} fill="none"/><ellipse cx="32" cy="38" rx="15" ry="20" fill="${C.leaf}" ${K}/><path d="M32 22v36" ${K}/><path d="M20 24c2-14 22-14 24 0z" fill="${C.ink}"/><circle cx="26" cy="36" r="3" fill="${C.leaf3}"/><circle cx="38" cy="46" r="3" fill="${C.leaf3}"/>`,
  },
  {
    id: 'music', name: 'Music', title: 'nb_tunes', color: '#cfcbc6', w: 640, h: 740,
    icon: `${sh('M5 16h54v36H5z')}<rect x="5" y="16" width="54" height="36" rx="4" fill="${C.magenta}" ${K}/><rect x="12" y="22" width="40" height="18" fill="${C.paper}" ${K}/><circle cx="22" cy="31" r="5" fill="${C.ink}"/><circle cx="42" cy="31" r="5" fill="${C.ink}"/><path d="M16 52l4-8h24l4 8" fill="${C.plum}" ${K}/>`,
  },
  {
    id: 'mail', name: 'Contact', title: 'contact', color: '#cfcbc6', w: 700, h: 630,
    icon: `${sh('M6 15h52v36H6z')}<rect x="6" y="15" width="52" height="36" fill="${C.paper}" ${K}/><path d="M6 15l26 21 26-21" fill="${C.sky}" ${K}/><circle cx="50" cy="16" r="9" fill="${C.pink}" ${K}/><path d="M50 12v8M46 16h8" ${K}/>`,
  },
];

export const resumeIcon = `${sh('M14 5h26l11 11v43H14z')}<path d="M14 5h26l11 11v43H14z" fill="${C.paper}" ${K}/><path d="M40 5v11h11" fill="${C.bone}" ${K}/><path d="M21 24h23M21 32h23M21 40h23M21 48h14" ${K}/>`;
export const trashIcon = `${sh('M14 18h36l-4 42H18z')}<path d="M14 18h36l-4 42H18z" fill="${C.grey}" ${K}/><path d="M10 12h44v7H10zM26 12V6h12v6" fill="${C.bone}" ${K}/><path d="M25 26l1 26M32 26v26M39 26l-1 26" ${K}/>`;
export const byId = (id: string) => apps.find((a) => a.id === id)!;
