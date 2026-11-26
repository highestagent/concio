import type {Figure} from '../../types';

// Units: schematic Earth globe (radius = 1.15 units; latitude bands 0°–30°, 30°–60°, 60°–90°).
// Key textbook values: 3 circulation cells per hemisphere (Hadley, Ferrel, Polar);
// ITCZ rising air at 0°, subtropical high sinking at ~30°, polar front rising at ~60°;
// Coriolis deflects winds right in NH, left in SH.
const script = String.raw`
const R = 1.15, D = Math.PI / 180;
sphere('Earth', [0, 0, 0], R, 0x3b6fd9, { roughness: 0.55 });
[0, 30, -30, 60, -60].forEach((lat, i) => {
  const r = (R + 0.01) * Math.cos(lat * D);
  const y = (R + 0.01) * Math.sin(lat * D);
  ring('Earth_lat' + i, [0, y, 0], r, [0, 1, 0], lat === 0 ? 0.014 : 0.008, lat === 0 ? 0x101614 : 0xd8ddd9);
});

function cellLoop(name, latA, latB, side, color) {
  const pts = [];
  const steps = 16;
  const rIn = R + 0.07, rOut = R + 0.40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (latA + (latB - latA) * t) * D;
    const r = rIn + (rOut - rIn) * Math.sin(Math.PI * t);
    pts.push([side * r * Math.cos(lat), r * Math.sin(lat), 0]);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const lat = (latA + (latB - latA) * t) * D;
    pts.push([side * rIn * Math.cos(lat), rIn * Math.sin(lat), 0]);
  }
  let cx = 0, cy = 0;
  pts.forEach((p) => { cx += p[0]; cy += p[1]; });
  cx /= pts.length; cy /= pts.length;
  const m = tube(name, pts, 0.042, color);
  m.geometry.translate(-cx, -cy, 0);
  m.position.set(cx, cy, 0);
}

for (const s of [1, -1]) {
  cellLoop('Hadley_N' + (s > 0 ? 'R' : 'L'), 2, 28, s, 0xe5483b);
  cellLoop('Hadley_S' + (s > 0 ? 'R' : 'L'), -2, -28, s, 0xe5483b);
  cellLoop('Ferrel_N' + (s > 0 ? 'R' : 'L'), 32, 58, s, 0x4fae5c);
  cellLoop('Ferrel_S' + (s > 0 ? 'R' : 'L'), -32, -58, s, 0x4fae5c);
  cellLoop('Polar_N' + (s > 0 ? 'R' : 'L'), 62, 86, s, 0x8e5bd0);
  cellLoop('Polar_S' + (s > 0 ? 'R' : 'L'), -62, -86, s, 0x8e5bd0);
}

function windArrow(name, lat1, lon1, lat2, lon2) {
  const rw = R + 0.06;
  const pt = (la, lo) => [rw * Math.cos(la * D) * Math.sin(lo * D), rw * Math.sin(la * D), rw * Math.cos(la * D) * Math.cos(lo * D)];
  arrow(name, pt(lat1, lon1), pt(lat2, lon2), 0xf0ad4e, 0.032);
}
windArrow('SurfaceWinds_NE1', 24, 18, 8, -10);
windArrow('SurfaceWinds_NE2', 24, -12, 8, -40);
windArrow('SurfaceWinds_SE1', -24, 18, -8, -10);
windArrow('SurfaceWinds_SE2', -24, -12, -8, -40);
windArrow('SurfaceWinds_NW1', 36, -32, 52, 2);
windArrow('SurfaceWinds_NW2', 36, 6, 52, 38);
windArrow('SurfaceWinds_SW1', -36, -32, -52, 2);
windArrow('SurfaceWinds_SW2', -36, 6, -52, 38);
`;

export const globalCirculation: Figure = {
  id: 'global-circulation',
  number: 33,
  title: 'Global circulation cells',
  subject: 'Earth science',
  caption: 'Hadley · Ferrel · Polar · Coriolis winds',
  verified: true,
  script,
  cameraOrbit: '26deg 14deg auto',
  layers: [
    {label: 'Convection cells', meshes: ['Hadley', 'Ferrel', 'Polar']},
    {label: 'Surface winds', meshes: ['SurfaceWinds']},
    {label: 'Earth globe', meshes: ['Earth']},
  ],
  parts: [
    {
      id: 'earth',
      name: 'Earth & latitude bands',
      hint: '0°, 30°, 60°',
      meshes: ['Earth'],
      anchor: [0, -0.05, 1.18],
      facts: [
        {label: 'Equator (0°)', value: 'ITCZ low pressure'},
        {label: 'Subtropics (30°)', value: 'high pressure belts'},
        {label: 'Subpolar (60°)', value: 'polar front lows'},
      ],
      notes:
        'Uneven solar heating warms the equator far more than the poles, setting up planetary-scale atmospheric convection. Latitude belts at 0°, 30°, and 60° mark the major rising (wet) and sinking (dry) pressure zones.',
    },
    {
      id: 'hadley',
      name: 'Hadley cells',
      hint: '0°–30° lat',
      meshes: ['Hadley'],
      anchor: [1.46, 0.36, 0.1],
      facts: [
        {label: 'Span', value: '0° to ±30° latitude'},
        {label: 'Driver', value: 'thermally direct'},
        {label: 'Surface return', value: 'trade winds'},
      ],
      notes:
        'In each Hadley cell, intense tropical heating lifts warm, moist air along the Intertropical Convergence Zone (0°), producing heavy rainforest rainfall. The dried air spreads poleward aloft, cools, and sinks around 30° latitude, creating the world’s major subtropical desert belts.',
    },
    {
      id: 'ferrel',
      name: 'Ferrel cells',
      hint: '30°–60° lat',
      meshes: ['Ferrel'],
      anchor: [1.14, 1.02, 0.1],
      facts: [
        {label: 'Span', value: '±30° to ±60° latitude'},
        {label: 'Driver', value: 'thermally indirect'},
        {label: 'Surface wind', value: 'prevailing westerlies'},
      ],
      notes:
        'The mid-latitude Ferrel cells sit between the Hadley and Polar cells like an intermediate gear driven by storm eddies. At the surface, air flows poleward from 30° toward 60°, deflected eastward into the prevailing westerlies.',
    },
    {
      id: 'polar',
      name: 'Polar cells',
      hint: '60°–90° lat',
      meshes: ['Polar'],
      anchor: [0.46, 1.44, 0.1],
      facts: [
        {label: 'Span', value: '±60° to ±90° latitude'},
        {label: 'Driver', value: 'thermally direct'},
        {label: 'Surface wind', value: 'polar easterlies'},
      ],
      notes:
        'Cold, dense air sinks over the poles (90°) and spreads toward ~60° latitude as polar easterlies. Where cold polar air meets warmer mid-latitude westerlies along the polar front (~60°), air rises and spawns cyclonic storms.',
    },
    {
      id: 'surface-winds',
      name: 'Trade winds & westerlies',
      hint: 'Coriolis',
      meshes: ['SurfaceWinds'],
      anchor: [-0.32, 0.3, 1.24],
      facts: [
        {label: 'NH deflection', value: 'to the right'},
        {label: 'SH deflection', value: 'to the left'},
      ],
      notes:
        'Because Earth spins eastward beneath moving air, the Coriolis effect deflects surface winds to the right in the Northern Hemisphere and to the left in the Southern Hemisphere. That bends equatorward Hadley flow into northeast/southeast trade winds and poleward Ferrel flow into mid-latitude westerlies.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the tropical convection loops where warm air rises near the equator and sinks near 30° latitude.',
      answer: 'hadley',
      explain: 'Hadley cells span 0°–30° latitude, driving equatorial rainfall and subtropical deserts.',
    },
    {
      kind: 'choice',
      prompt: 'In the Northern Hemisphere, which direction does the Coriolis effect deflect moving surface winds?',
      options: ['To the left', 'To the right', 'Straight poleward', 'Straight downward'],
      answer: 1,
      explain: 'Earth’s rotation deflects moving air to the right of its path in the Northern Hemisphere (and to the left in the Southern Hemisphere).',
    },
    {
      kind: 'tap',
      prompt: 'Tap the surface wind arrows deflected across latitude bands by Earth’s rotation.',
      answer: 'surface-winds',
      explain: 'Trade winds (0°–30°) and westerlies (30°–60°) curve zonally under Coriolis deflection.',
    },
    {
      kind: 'choice',
      prompt: 'Near which latitude do sinking dry air masses produce most of Earth’s major subtropical deserts?',
      options: ['0° equator', '~30° N and S', '~60° N and S', '90° poles'],
      answer: 1,
      explain: 'The descending branch of the Hadley cell around 30° latitude warms by compression and suppresses rainfall.',
    },
    {
      kind: 'type',
      prompt: 'Why does Earth form three circulation cells per hemisphere instead of a single equator-to-pole loop?',
      answer: 'Earth’s rotation creates the Coriolis effect, which deflects poleward-flowing upper air into strong zonal jets around 30° latitude, breaking circulation into three latitude cells.',
      explain: 'Coriolis deflection prevents air from traveling straight from the equator to the poles, splitting transport into Hadley, Ferrel, and Polar cells.',
    },
  ],
};
