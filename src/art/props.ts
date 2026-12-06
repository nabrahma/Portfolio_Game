// The small things on the desk.
import { C, O, poly, r1, toy, type Layer, type Pt } from './lib';

function pens(): Layer {
  return {
    id: 'pens', d: 915, box: [400, 640, 170, 330],
    svg: `<polygon points="430,946 520,946 560,916 500,910" fill="${C.ink}"/>` + toy('pens', 'Rattle the pen holder', `
      <g class="pen"><polygon points="438,840 458,838 446,692 436,668 428,694" fill="${C.yellow}" ${O}/><polygon points="436,668 431,684 442,683" fill="${C.ink}"/></g>
      <g class="pen"><rect x="458" y="700" width="20" height="140" fill="${C.peri}" ${O}/><rect x="458" y="690" width="20" height="40" fill="${C.ink}" ${O}/></g>
      <g class="pen"><polygon points="482,840 496,842 512,730 500,728" fill="${C.rust}" ${O}/><path d="M499 730L514 732L518 712C524 690 516 676 518 664C506 678 498 694 500 714Z" fill="${C.paper}" ${O}/><path d="M508 700C506 688 512 676 518 664C516 676 524 690 518 704Z" fill="${C.pink}"/></g>
      <g class="pen"><polygon points="470,840 484,840 490,704 478,703" fill="${C.leaf}" ${O}/></g>
      <path d="M422 806H510L504 940Q466 956 428 940Z" fill="${C.teal}" ${O}/><path d="M424 808H446L450 945Q438 943 430 939Z" fill="#1d6f69"/><path d="M425 850H507L506 884H426Z" fill="${C.paper}" ${O}/><text x="466" y="874" font-family="Dela Gothic One" font-size="17" text-anchor="middle" fill="${C.ink}">TOOLS</text>`),
  };
}

function mug(): Layer {
  const bands = [C.red, C.orange, C.cream, C.leaf, C.peri];
  const steam = bands.map((c, i) => {
    const o = (i - 2) * 13;
    return `<path class="steam" d="M${150 + o * 0.5} 872C${170 + o} 820 ${60 + o} 800 ${64 + o} 742C${68 + o} 690 ${128 + o} 690 ${92 + o} 626C${72 + o} 590 ${20 + o} 590 ${-30 + o} 560S${-260 + o} 540 ${-420 + o} 430" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`;
  }).join('');
  return {
    id: 'mug', portrait: [330, 300], d: 820, box: [-460, 400, 760, 640],
    svg: `<polygon points="90,1010 226,1010 290,975 240,960" fill="${C.ink}"/>` + toy('mug', 'Sip the chai', `<g class="steamwrap">${steam}</g><g class="mugwrap"><path d="M96 908C40 900 34 984 98 980" fill="none" stroke="${C.ink}" stroke-width="22"/><path d="M96 908C40 900 34 984 98 980" fill="none" stroke="${C.bone}" stroke-width="15"/>
      <path d="M86 872H228L220 1000Q156 1024 94 1000Z" fill="${C.paper}" ${O}/><path d="M198 874H226L218 998Q206 1004 192 1007Z" fill="${C.bone}"/><ellipse cx="157" cy="872" rx="71" ry="17" fill="${C.paper}" ${O}/><ellipse cx="157" cy="874" rx="59" ry="12" fill="#6b3418" ${O}/><path d="M112 876Q140 866 176 880" stroke="#a5622f" stroke-width="4" fill="none"/>
      <text x="150" y="958" font-family="Modak" font-size="62" fill="${C.peri2}" text-anchor="middle">चाय</text><text x="150" y="990" font-family="Michroma" font-size="10" fill="${C.peri2}" text-anchor="middle">HP +50</text></g>`),
  };
}

function walkman(): Layer {
  const reel = (x: number) => `<g class="reel" data-x="${x}"><circle cx="${x}" cy="0" r="15" fill="${C.paper}" ${O}/>${[0, 60, 120].map((a) => `<rect x="${x - 2}" y="-11" width="4" height="22" fill="${C.ink}" transform="rotate(${a} ${x} 0)"/>`).join('')}<circle cx="${x}" cy="0" r="5" fill="${C.paper}"/></g>`;
  return {
    id: 'walkman', portrait: [430, 250], d: 800, box: [280, 920, 320, 170],
    svg: `<polygon points="318,1040 480,1066 520,1040 470,1000" fill="${C.ink}"/>` + toy('walkman', 'Play or pause the music', `<g transform="translate(400 1004) rotate(7)"><path d="M78 -30C120 -70 170 -20 150 10C140 30 112 20 118 0" fill="none" stroke="${C.ink}" stroke-width="6"/><rect x="-92" y="-52" width="176" height="104" rx="10" fill="${C.blue2}" ${O}/><rect x="-96" y="-58" width="176" height="104" rx="10" fill="${C.peri}" ${O}/><rect x="-96" y="-58" width="176" height="24" rx="10" fill="${C.orange}" ${O}/><text x="-84" y="-41" font-family="Michroma" font-size="11" fill="${C.ink}">NB·TUNES VOL.1</text><rect x="-76" y="-26" width="112" height="56" rx="8" fill="${C.ink}" ${O}/><g transform="translate(-20 2)">${reel(-26)}${reel(26)}<rect x="-8" y="-3" width="16" height="6" fill="${C.rust}"/></g><rect x="48" y="-24" width="22" height="14" fill="${C.pink}" ${O}/><rect x="48" y="-6" width="22" height="14" fill="${C.paper}" ${O}/><rect x="48" y="12" width="22" height="14" fill="${C.paper}" ${O}/><path d="M55 15L64 19L55 23Z" fill="${C.ink}"/></g>`),
  };
}

function d20(): Layer {
  const cx = 1392, cy = 978, R = 56;
  const h: Pt[] = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return [r1(cx + Math.cos(a) * R), r1(cy + Math.sin(a) * R)]; });
  const t: Pt[] = [0, 1, 2].map((i) => { const a = ((Math.PI * 2) / 3) * i - Math.PI / 2; return [r1(cx + Math.cos(a) * R * 0.62), r1(cy + Math.sin(a) * R * 0.62 + 2)]; });
  const f = (p: Pt[], c: string) => poly(p, c, `stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"`);
  return {
    id: 'd20', portrait: [-40, 150], d: 850, box: [1310, 890, 190, 160],
    svg: `<polygon points="1360,1030 1440,1026 1486,1004 1430,984" fill="${C.ink}"/>` + toy('d20', 'Roll the twenty-sided die', `<g class="die">${f([h[0], h[1], t[0]], '#ff7db4')}${f([h[1], t[1], t[0]], C.pink)}${f([h[1], h[2], t[1]], '#c42873')}${f([h[2], h[3], t[1]], '#8f1a53')}${f([h[3], t[2], t[1]], '#a82063')}${f([h[3], h[4], t[2]], '#8f1a53')}${f([h[4], h[5], t[2]], '#d63280')}${f([h[5], t[0], t[2]], '#ff5fa2')}${f([h[5], h[0], t[0]], '#ff9cc7')}${f(t, '#ff4d9a')}<text class="pip" x="${cx}" y="${cy + 15}" font-family="Dela Gothic One" font-size="29" text-anchor="middle" fill="#fff" stroke="${C.ink}" stroke-width="4" paint-order="stroke">20</text></g>`),
  };
}

function pad(): Layer {
  const body = 'M-104 -22C-98 -58 -66 -62 -44 -57L44 -57C66 -62 98 -58 104 -22C118 33 122 68 92 72C68 74 57 37 40 31L-40 31C-57 37 -68 74 -92 72C-122 68 -118 33 -104 -22Z';
  return {
    id: 'pad', portrait: [-330, 250], d: 830, box: [1480, 870, 280, 220],
    svg: toy('pad', 'Press the game controller', `<g class="padwrap"><g transform="translate(1612 970) rotate(-9)">
      <path transform="translate(10 14)" d="${body}" fill="${C.ink}"/><path d="${body}" fill="${C.paper}" ${O}/>
      <path d="M-104 -22C-98 -58 -66 -62 -44 -57L44 -57C66 -62 98 -58 104 -22L106 -14C80 -40 -80 -40 -106 -14Z" fill="${C.pink}" ${O}/>
      <path d="M-72 -18H-58V-4H-44V10H-58V24H-72V10H-86V-4H-72Z" fill="${C.ink}"/>
      <g class="btns"><circle cx="66" cy="-16" r="10" fill="${C.yellow}" ${O}/><circle cx="84" cy="2" r="10" fill="${C.red}" ${O}/><circle cx="66" cy="20" r="10" fill="${C.leaf}" ${O}/><circle cx="48" cy="2" r="10" fill="${C.peri}" ${O}/></g>
      <circle cx="-26" cy="18" r="15" fill="${C.grey3}" ${O}/><circle cx="-26" cy="15" r="9" fill="${C.ink}"/><circle cx="24" cy="18" r="15" fill="${C.grey3}" ${O}/><circle cx="24" cy="15" r="9" fill="${C.ink}"/><rect x="-16" y="-24" width="12" height="7" rx="3" fill="${C.ink}"/><rect x="4" y="-24" width="12" height="7" rx="3" fill="${C.ink}"/></g></g>`),
  };
}

function floppies(): Layer {
  const fd = (x: number, y: number, rot: number, c: string, t: string) => `<g class="floppy"><g transform="translate(${x} ${y}) rotate(${rot})"><path transform="translate(7 8)" d="M-46 -46H36L46 -36V46H-46Z" fill="${C.ink}"/><path d="M-46 -46H36L46 -36V46H-46Z" fill="${c}" ${O}/><rect x="-22" y="-46" width="46" height="30" fill="${C.bone}" ${O}/><rect x="4" y="-41" width="11" height="20" fill="${C.ink}"/><rect x="-32" y="-4" width="64" height="50" fill="${C.paper}" ${O}/><text x="0" y="16" font-family="Gochi Hand" font-size="19" text-anchor="middle" fill="${C.ink}">${t}</text><path d="M-24 25H24M-24 34H24" stroke="${C.ink}" stroke-width="1.5"/></g></g>`;
  return {
    id: 'floppies', portrait: [-420, 420], d: 840, box: [1710, 820, 240, 200],
    svg: toy('floppies', 'Shuffle the floppy disks', fd(1856, 905, 18, C.magenta, 'final') + fd(1820, 911, -6, C.peri, 'final 2') + fd(1796, 922, 9, C.orange, 'FINAL!!')),
  };
}

export const pensLayer = pens();
export const mugLayer = mug();
export const walkmanLayer = walkman();
export const d20Layer = d20();
export const padLayer = pad();
export const floppiesLayer = floppies();
