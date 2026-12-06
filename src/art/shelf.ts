// The right side: the PLAY sign, Buddy on a beanbag behind glass, and the pink lamp.
import { C, O, poly, toy, type Layer, type Pt } from './lib';

const GLYPH: Record<string, { w: number; o: Pt[]; h?: Pt[] }> = {
  P: { w: 78, o: [[0, 0], [60, 0], [78, 18], [78, 58], [60, 76], [28, 76], [28, 124], [0, 124]], h: [[28, 26], [50, 26], [50, 50], [28, 50]] },
  L: { w: 68, o: [[0, 0], [28, 0], [28, 96], [68, 96], [68, 124], [0, 124]] },
  A: { w: 80, o: [[0, 124], [0, 34], [28, 0], [52, 0], [80, 34], [80, 124], [52, 124], [52, 90], [28, 90], [28, 124]], h: [[28, 64], [28, 42], [35, 28], [45, 28], [52, 42], [52, 64]] },
  Y: { w: 80, o: [[0, 0], [28, 0], [40, 40], [52, 0], [80, 0], [54, 76], [54, 124], [26, 124], [26, 76]] },
};
const dPath = (p: Pt[]) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';

function letter(ch: string, x: number, y: number, i: number) {
  const g = GLYPH[ch], path = dPath(g.o) + (g.h ? dPath(g.h) : '');
  let ex = '';
  for (let k = 12; k > 0; k -= 2) ex += `<path d="${path}" fill-rule="evenodd" transform="translate(${k} ${-k * 0.5})" fill="${k > 10 ? C.ink : C.rust}" ${k > 10 ? O : ''}/>`;
  return `<g class="letter"><g transform="translate(${x} ${y})">${ex}<path d="${path}" fill-rule="evenodd" fill="${C.yellow}"/><clipPath id="lc${i}"><path clip-rule="evenodd" d="${path}"/></clipPath><polygon points="0,124 80,30 80,124" fill="${C.orange}" clip-path="url(#lc${i})"/><path d="${path}" fill-rule="evenodd" fill="none" ${O}/></g></g>`;
}

/** Buddy alone, also used as the portrait on the player card. Crop with viewBox 1620 690 240 190. */
export const buddyArt = `<path d="M1640 872C1618 800 1650 720 1716 712C1796 704 1840 770 1846 872Z" fill="${C.leaf2}" ${O}/><path d="M1716 712C1780 712 1822 770 1826 872H1846C1840 770 1796 704 1716 712Z" fill="${C.leaf}"/>
        <path d="M1682 872C1676 826 1690 800 1730 800C1772 800 1786 826 1782 872Z" fill="${C.paper}" ${O}/>
        <ellipse cx="1700" cy="868" rx="24" ry="14" fill="${C.orange}" ${O}/><ellipse cx="1764" cy="868" rx="24" ry="14" fill="${C.orange}" ${O}/>
        <g class="buddyhead"><path d="M1672 762C1670 742 1674 724 1676 712L1698 728C1718 720 1742 720 1762 728L1784 712C1788 726 1790 744 1788 762C1786 800 1760 812 1730 812C1700 812 1674 800 1672 762Z" fill="${C.orange}" ${O}/><path d="M1674 772C1680 802 1704 811 1730 811C1760 811 1782 800 1786 770C1776 796 1756 802 1730 802C1704 802 1684 794 1674 772Z" fill="${C.orange2}"/>
          <path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.ink}" stroke-width="13"/><path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.magenta}" stroke-width="8"/><rect x="1660" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/><rect x="1777" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/>
          <g class="buddyeyes"><circle cx="1712" cy="768" r="6" fill="${C.ink}"/><circle cx="1750" cy="768" r="6" fill="${C.ink}"/></g><ellipse cx="1700" cy="782" rx="9" ry="5" fill="${C.pink}"/><ellipse cx="1762" cy="782" rx="9" ry="5" fill="${C.pink}"/><path d="M1724 780Q1731 788 1738 780" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/></g>
        <g class="handheld"><rect x="1694" y="826" width="74" height="34" rx="9" fill="${C.ink}"/><rect x="1696" y="824" width="70" height="32" rx="8" fill="${C.bone}" ${O}/><rect x="1714" y="829" width="34" height="22" fill="${C.teal}" ${O}/><circle cx="1705" cy="840" r="4" fill="${C.ink}"/><circle cx="1757" cy="840" r="4" fill="${C.pink}"/>
        <ellipse cx="1692" cy="840" rx="13" ry="11" fill="${C.orange}" ${O}/><ellipse cx="1770" cy="840" rx="13" ry="11" fill="${C.orange}" ${O}/></g>`;

function shelf(): Layer {
  const stripes = [C.red, C.orange, C.yellow, C.leaf, C.peri].map((c, i) => `<rect x="1572" y="${622 + i * 9.5}" width="640" height="10" fill="${c}"/>`).join('');
  let x = 1592;
  const word = ['P', 'L', 'A', 'Y'].map((ch, i) => { const s = letter(ch, x, 462, i); x += GLYPH[ch].w + 14; return s; }).join('');
  return {
    id: 'shelf', d: 1180, box: [1540, 420, 720, 490],
    svg: `<rect x="1572" y="668" width="640" height="212" fill="#3c4668"/><polygon points="1572,820 2212,820 2212,880 1572,880" fill="#262b40"/>
      ${toy('buddy', 'Say hi to Buddy', buddyArt)}
      <g style="pointer-events:none"><polygon points="1600,668 1668,668 1592,880 1572,880 1572,746" fill="#fff" opacity=".16"/><polygon points="1820,668 1920,668 1844,880 1744,880" fill="#fff" opacity=".12"/><polygon points="1936,668 1958,668 1882,880 1860,880" fill="#fff" opacity=".16"/></g>
      <rect x="1572" y="668" width="640" height="212" fill="none" ${O}/>
      <rect x="1560" y="600" width="660" height="24" fill="${C.cream}" ${O}/>${poly([[1590, 582], [2220, 582], [2220, 600], [1560, 600]], C.paper, O)}
      <rect x="1572" y="622" width="640" height="48" fill="${C.ink}"/>${stripes}<rect x="1572" y="622" width="640" height="48" fill="none" ${O}/>
      ${toy('letters', 'Bounce the PLAY letters', word)}`,
  };
}

function lamp(): Layer {
  return {
    id: 'lamp', portrait: [-350, -470], d: 890, box: [1440, 60, 780, 720],
    svg: `<polygon class="beam" points="1700,318 1880,410 1960,592 1568,592" fill="${C.yellow}" opacity=".2" style="pointer-events:none"/>
      <path d="M1868 180L2190 330" stroke="${C.ink}" stroke-width="24"/><path d="M1868 180L2190 330" stroke="${C.pink}" stroke-width="17"/><path d="M1872 176L2190 324" stroke="${C.pink2}" stroke-width="4"/>
      ${toy('lamp', 'Switch the desk lamp', `<g class="lamphead"><g transform="translate(1866 172) rotate(28)">
        <rect x="-27" y="-22" width="54" height="34" rx="8" fill="${C.plum}" ${O}/><path d="M-30 8H30L38 50H-38Z" fill="${C.pink}" ${O}/><path d="M-32 22H33M-35 36H36" stroke="${C.plum}" stroke-width="4"/>
        <ellipse cx="0" cy="204" rx="114" ry="36" fill="#2b0e25" ${O}/><circle class="bulb" cx="0" cy="208" r="36" fill="${C.yellow}" ${O}/><path d="M-16 222A24 24 0 0 0 10 232" stroke="#fff3c8" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M-40 48H40C52 92 78 128 114 204C70 178-70 178-114 204C-78 128-52 92-40 48Z" fill="${C.pink}" ${O}/>
        <path d="M-38 50H-22C-34 100-64 150-84 188C-94 192-102 196-110 201C-76 128-50 92-38 50Z" fill="${C.pink2}"/><path d="M28 50H38C50 92 76 128 110 201C102 196 92 192 80 188C66 150 36 100 28 50Z" fill="#b21f6c"/></g></g>`)}`,
  };
}

export const shelfLayer = shelf();
export const lampLayer = lamp();
