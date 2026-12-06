// Two flat illustrations: Buddy (player card, loader, TV) and the cat (404).
import { C, O } from './lib';

/** Crop with viewBox 1620 690 240 190. */
export const buddyArt = `<path d="M1640 872C1618 800 1650 720 1716 712C1796 704 1840 770 1846 872Z" fill="${C.leaf2}" ${O}/><path d="M1716 712C1780 712 1822 770 1826 872H1846C1840 770 1796 704 1716 712Z" fill="${C.leaf}"/>
        <path d="M1682 872C1676 826 1690 800 1730 800C1772 800 1786 826 1782 872Z" fill="${C.paper}" ${O}/>
        <ellipse cx="1700" cy="868" rx="24" ry="14" fill="${C.orange}" ${O}/><ellipse cx="1764" cy="868" rx="24" ry="14" fill="${C.orange}" ${O}/>
        <g class="buddyhead"><path d="M1672 762C1670 742 1674 724 1676 712L1698 728C1718 720 1742 720 1762 728L1784 712C1788 726 1790 744 1788 762C1786 800 1760 812 1730 812C1700 812 1674 800 1672 762Z" fill="${C.orange}" ${O}/><path d="M1674 772C1680 802 1704 811 1730 811C1760 811 1782 800 1786 770C1776 796 1756 802 1730 802C1704 802 1684 794 1674 772Z" fill="${C.orange2}"/>
          <path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.ink}" stroke-width="13"/><path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.magenta}" stroke-width="8"/><rect x="1660" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/><rect x="1777" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/>
          <g class="buddyeyes"><circle cx="1712" cy="768" r="6" fill="${C.ink}"/><circle cx="1750" cy="768" r="6" fill="${C.ink}"/></g><ellipse cx="1700" cy="782" rx="9" ry="5" fill="${C.pink}"/><ellipse cx="1762" cy="782" rx="9" ry="5" fill="${C.pink}"/><path d="M1724 780Q1731 788 1738 780" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/></g>
        <g class="handheld"><rect x="1694" y="826" width="74" height="34" rx="9" fill="${C.ink}"/><rect x="1696" y="824" width="70" height="32" rx="8" fill="${C.bone}" ${O}/><rect x="1714" y="829" width="34" height="22" fill="${C.teal}" ${O}/><circle cx="1705" cy="840" r="4" fill="${C.ink}"/><circle cx="1757" cy="840" r="4" fill="${C.pink}"/>
        <ellipse cx="1692" cy="840" rx="13" ry="11" fill="${C.orange}" ${O}/><ellipse cx="1770" cy="840" rx="13" ry="11" fill="${C.orange}" ${O}/></g>`;

/** Just the head. Crop with viewBox 1650 686 160 134. */
export const buddyHead = `<g class="buddyhead"><path d="M1672 762C1670 742 1674 724 1676 712L1698 728C1718 720 1742 720 1762 728L1784 712C1788 726 1790 744 1788 762C1786 800 1760 812 1730 812C1700 812 1674 800 1672 762Z" fill="${C.orange}" ${O}/><path d="M1674 772C1680 802 1704 811 1730 811C1760 811 1782 800 1786 770C1776 796 1756 802 1730 802C1704 802 1684 794 1674 772Z" fill="${C.orange2}"/>
          <path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.ink}" stroke-width="13"/><path d="M1674 752C1672 690 1786 690 1786 752" fill="none" stroke="${C.magenta}" stroke-width="8"/><rect x="1660" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/><rect x="1777" y="744" width="24" height="42" rx="11" fill="${C.magenta}" ${O}/>
          <g class="buddyeyes"><circle cx="1712" cy="768" r="6" fill="${C.ink}"/><circle cx="1750" cy="768" r="6" fill="${C.ink}"/></g><ellipse cx="1700" cy="782" rx="9" ry="5" fill="${C.pink}"/><ellipse cx="1762" cy="782" rx="9" ry="5" fill="${C.pink}"/><path d="M1724 780Q1731 788 1738 780" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/></g>`;

/** Crop with viewBox 1310 640 230 240. */
export const catArt = `
      <path class="tail" d="M1440 858C1488 872 1520 846 1506 812C1500 794 1512 782 1522 794" fill="none" stroke="${C.ink}" stroke-width="19" stroke-linecap="round"/>
      <path d="M1334 872C1322 814 1350 778 1364 752H1428C1444 780 1472 815 1458 872Z" fill="#1b1817"/>
      <path d="M1334 872C1322 814 1350 778 1364 752H1376C1352 790 1344 826 1350 872Z" fill="${C.peri2}"/>
      <path d="M1380 872C1376 850 1378 836 1382 826M1414 872C1418 850 1416 836 1412 826" stroke="#3c3735" stroke-width="3" fill="none"/>
      <g class="cathead"><path d="M1350 726C1347 702 1348 686 1350 660L1376 684C1388 680 1404 680 1416 684L1442 660C1444 688 1445 704 1442 726C1438 752 1418 766 1396 766C1374 766 1354 752 1350 726Z" fill="#1b1817"/>
        <path d="M1350 726C1347 702 1348 686 1350 660L1358 667C1354 700 1356 734 1374 760C1360 754 1352 742 1350 726Z" fill="${C.peri2}"/>
        <path d="M1356 672L1372 687L1358 694ZM1436 672L1420 687L1434 694Z" fill="${C.pink}"/>
        <g class="cateyes"><ellipse cx="1377" cy="722" rx="11" ry="12" fill="${C.yellow}"/><ellipse cx="1416" cy="722" rx="11" ry="12" fill="${C.yellow}"/><g class="pupils"><ellipse cx="1377" cy="722" rx="4" ry="10" fill="${C.ink}"/><ellipse cx="1416" cy="722" rx="4" ry="10" fill="${C.ink}"/></g></g>
        <path d="M1391 738H1402L1396 744Z" fill="${C.pink2}"/><path d="M1396 744Q1396 752 1387 752M1396 744Q1397 752 1406 752" stroke="${C.cream}" stroke-width="2" fill="none"/>
        <path d="M1368 742L1338 736M1368 748L1340 752M1425 742L1455 736M1425 748L1453 752" stroke="${C.cream}" stroke-width="2"/></g>
      <path d="M1360 758Q1396 778 1433 758L1431 768Q1396 788 1362 768Z" fill="${C.pink}"/><circle cx="1397" cy="778" r="9" fill="${C.yellow}" ${O}/>`;
