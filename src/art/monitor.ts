import { C, O, SCREEN as S, poly, toy, type Layer } from './lib';

function monitor(): Layer {
  return {
    id: 'monitor', d: 1000, box: [440, 40, 1120, 860],
    svg: `
      <!-- stand -->
      ${poly([[862, 790], [1138, 790], [1160, 836], [840, 836]], C.grey3, O)}
      <path d="M806 828H1194L1226 852Q1230 862 1216 862H784Q770 862 774 852Z" fill="${C.bone}" ${O}/><path d="M774 854Q772 862 784 862H1216Q1228 862 1226 854Z" fill="${C.grey2}"/>
      <!-- shell -->
      <path d="M494 88H1506Q1520 88 1521 102L1530 786Q1530 800 1516 800H484Q470 800 470 786L479 102Q480 88 494 88Z" fill="${C.grey}" ${O}/>
      <path d="M494 90H1506Q1519 90 1519 102L1519 110H481L481 102Q481 90 494 90Z" fill="${C.bone}"/>
      <path d="M471 712H1529L1530 786Q1530 800 1516 800H484Q470 800 470 786Z" fill="${C.grey3}" ${O}/>
      <path d="M471 780L470 786Q470 800 484 800H1516Q1530 800 1530 786V780Z" fill="${C.soot}"/>
      <!-- bevel -->
      ${poly([[514, 122], [1486, 122], [1448, 152], [552, 152]], C.grey2, O)}
      ${poly([[514, 122], [552, 152], [552, 660], [514, 694]], '#a5a29c', O)}
      ${poly([[1486, 122], [1448, 152], [1448, 660], [1486, 694]], '#6a6764', O)}
      ${poly([[514, 694], [552, 660], [1448, 660], [1486, 694]], C.cream, O)}
      <rect x="546" y="146" width="908" height="518" rx="34" fill="#0c0b0b" ${O}/>
      <rect class="glass" x="${S.x}" y="${S.y}" width="${S.w}" height="${S.h}" rx="${S.r}" fill="#0d1016"/>
      <path d="M566 640Q566 652 580 652H1420Q1434 652 1434 640" stroke="#3a3836" stroke-width="3" fill="none"/>
      <!-- vents and badge -->
      <g fill="${C.ink}">${Array.from({ length: 9 }, (_, i) => `<rect x="${1180 + i * 13}" y="738" width="6" height="36" rx="3"/>`).join('')}</g>
      <rect x="1372" y="94" width="124" height="18" fill="${C.ink}"/><text x="1434" y="107.5" font-family="Michroma" font-size="10" fill="${C.paper}" text-anchor="middle" letter-spacing="1">NB-OS 28</text>
      <circle class="led" cx="1150" cy="756" r="6" fill="${C.rust}"/>
      <!-- smiley power button -->
      ${toy('power', 'Monitor power button', `<circle cx="1003" cy="760" r="30" fill="${C.ink}"/><g class="smile"><circle cx="1000" cy="756" r="29" fill="${C.bone}" ${O}/><g class="eyes"><rect x="988" y="744" width="6" height="13" rx="3" fill="${C.ink}"/><rect x="1006" y="744" width="6" height="13" rx="3" fill="${C.ink}"/></g><path d="M984 762Q1000 780 1016 762" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/></g>`)}
      <!-- pink label -->
      ${toy('label', 'Peel the pink label', `<g class="peel"><g transform="rotate(5 930 96)"><rect x="852" y="50" width="160" height="26" fill="${C.cream}" opacity=".85"/><text x="932" y="67" font-family="Michroma" font-size="8" text-anchor="middle" fill="${C.pink}">PLAYER ONE PLAYER ONE</text><rect x="850" y="72" width="164" height="46" fill="${C.magenta}" ${O}/><text x="932" y="105" font-family="Gochi Hand" font-size="26" text-anchor="middle" fill="#fff">ship it today!</text></g></g>`)}
      <!-- green note -->
      ${toy('note', 'Lift the green sticky note', `<polygon points="676,742 852,734 836,868 648,876" fill="${C.ink}"/><g class="notebody"><polygon points="684,732 862,726 842,862 656,868" fill="${C.leaf}" ${O}/><polygon points="684,732 862,726 853,782 676,787" fill="${C.leaf3}"/><polygon points="684,732 862,726 842,862 656,868" fill="none" ${O}/>
        <g font-family="Gochi Hand" fill="${C.ink}" transform="rotate(-2 760 800)"><text x="698" y="772" font-size="25">today's quest</text><text x="690" y="814" font-size="25">- fix one bug</text><text x="684" y="846" font-size="25">- pet the cat</text></g></g><rect x="752" y="706" width="30" height="44" fill="${C.bone}" ${O}/>`)}`,
  };
}

function cat(): Layer {
  return {
    id: 'cat', d: 985, box: [1300, 640, 250, 250],
    svg: toy('cat', 'Pet the cat', `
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
      <path d="M1360 758Q1396 778 1433 758L1431 768Q1396 788 1362 768Z" fill="${C.pink}"/><circle cx="1397" cy="778" r="9" fill="${C.yellow}" ${O}/>`),
  };
}

export const monitorLayer = monitor();
export const catLayer = cat();
