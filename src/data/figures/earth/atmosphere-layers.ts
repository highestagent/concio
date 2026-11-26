import type {Figure} from '../../types';

// Units: schematic compressed vertical column (heights not linear; total 5 atmospheric shells).
// Key textbook values: Troposphere 0–12 km (~75–80% mass, weather), Stratosphere 12–50 km
// (ozone peak 20–30 km, UV absorption), Mesosphere 50–85 km (coldest ~−90 °C, meteors),
// Thermosphere 85–600 km (aurora, ISS ~408 km), Exosphere >600 km.
const script = String.raw`
box('EarthSurface_land', [0.58, -1.65, 0], [1.24, 0.34, 1.4], 0x3d9a6b);
box('EarthSurface_sea', [-0.6, -1.65, 0], [1.16, 0.34, 1.4], 0x3b6fd9);

box('Troposphere', [0, -1.12, 0], [2.4, 0.64, 1.4], 0x8ec5fc, { material: translucent(0x8ec5fc, 0.32) });
sphere('Troposphere_cloud1', [-0.55, -1.04, 0.1], 0.16, 0xf4f5f4);
sphere('Troposphere_cloud2', [-0.36, -1.02, 0.1], 0.19, 0xf4f5f4);
sphere('Troposphere_cloud3', [-0.18, -1.05, 0.08], 0.14, 0xf4f5f4);
sphere('Troposphere_cloud4', [0.65, -1.12, -0.1], 0.15, 0xf4f5f4);

box('Stratosphere', [0, -0.42, 0], [2.4, 0.66, 1.4], 0x4d88e5, { material: translucent(0x4d88e5, 0.28) });
box('Stratosphere_ozone', [0, -0.46, 0], [2.42, 0.14, 1.42], 0x4fae5c, { material: translucent(0x4fae5c, 0.58) });

box('Mesosphere', [0, 0.28, 0], [2.4, 0.64, 1.4], 0x3655b3, { material: translucent(0x3655b3, 0.28) });
cylinder('Mesosphere_meteor', [0.65, 0.48, 0.15], [-0.45, 0.14, 0.15], 0.024, 0xf0ad4e);
sphere('Mesosphere_head', [-0.47, 0.13, 0.15], 0.06, 0xf04a0e);

box('Thermosphere', [0, 1.00, 0], [2.4, 0.70, 1.4], 0x2a3575, { material: translucent(0x2a3575, 0.24) });
tube('Thermosphere_aurora', [[-0.85, 0.92, 0.15], [-0.35, 1.08, -0.15], [0.25, 0.94, 0.18], [0.85, 1.12, -0.1]], 0.045, 0x4fae5c);
box('Thermosphere_iss', [0.55, 1.18, 0.22], [0.24, 0.06, 0.14], 0xd8ddd9);

box('Exosphere', [0, 1.72, 0], [2.4, 0.64, 1.4], 0x1b2242, { material: translucent(0x1b2242, 0.16) });
[[-0.7, 1.65, 0.2], [0.1, 1.84, -0.2], [0.75, 1.72, 0.1]].forEach((p, i) => {
  sphere('Exosphere_gas' + (i + 1), p, 0.055, 0x9aa3a0);
});
`;

export const atmosphereLayers: Figure = {
  id: 'atmosphere-layers',
  number: 32,
  title: 'Atmosphere layers',
  subject: 'Earth science',
  caption: 'Five thermal shells · ozone · ionosphere',
  verified: true,
  script,
  cameraOrbit: '24deg 14deg auto',
  layers: [
    {label: 'Lower atmosphere', meshes: ['EarthSurface', 'Troposphere', 'Stratosphere']},
    {label: 'Middle & upper', meshes: ['Mesosphere', 'Thermosphere']},
    {label: 'Exosphere', meshes: ['Exosphere']},
  ],
  parts: [
    {
      id: 'earth-surface',
      name: 'Earth’s surface',
      hint: '0 km · 101 kPa',
      meshes: ['EarthSurface'],
      anchor: [0, -1.65, 0.74],
      facts: [
        {label: 'Altitude', value: '0 km (sea level)'},
        {label: 'Air pressure', value: '101.325 kPa (1 atm)'},
        {label: 'Dry air mix', value: '78% N₂, 21% O₂, 0.9% Ar'},
      ],
      notes:
        'At Earth’s surface, the weight of the overlying air column produces a mean sea-level pressure of 101.3 kPa. Solar heating of land and ocean warms the lowest air from below, driving convection upward.',
    },
    {
      id: 'troposphere',
      name: 'Troposphere',
      hint: '0–12 km',
      meshes: ['Troposphere'],
      anchor: [-1.24, -1.12, 0.45],
      facts: [
        {label: 'Height', value: '8 km poles, 18 km equator'},
        {label: 'Mass share', value: '≈ 75–80% of air'},
        {label: 'Lapse rate', value: '≈ −6.5 °C/km'},
      ],
      notes:
        'The troposphere is the lowest, densest shell, holding roughly 75–80% of the atmosphere’s mass and nearly all water vapor. Temperature drops with altitude at about 6.5 °C/km, fueling clouds, storms, and everyday weather.',
    },
    {
      id: 'stratosphere',
      name: 'Stratosphere & ozone',
      hint: '12–50 km',
      meshes: ['Stratosphere'],
      anchor: [1.24, -0.42, 0.45],
      facts: [
        {label: 'Altitude', value: '12–50 km'},
        {label: 'Ozone peak', value: '≈ 20–30 km (O₃)'},
        {label: 'Temp trend', value: 'warms with height'},
      ],
      notes:
        'Above the tropopause, dry, stratified air resists vertical mixing. The ozone layer (green band, peaking at 20–30 km) absorbs damaging solar UV-B and UV-C radiation, warming the stratosphere with height up to ~0 °C at the stratopause.',
    },
    {
      id: 'mesosphere',
      name: 'Mesosphere',
      hint: '50–85 km',
      meshes: ['Mesosphere'],
      anchor: [-1.24, 0.28, 0.45],
      facts: [
        {label: 'Altitude', value: '50–85 km'},
        {label: 'Min temperature', value: '≈ −90 °C'},
        {label: 'Phenomenon', value: 'most meteors burn up'},
      ],
      notes:
        'With almost no ozone to absorb sunlight, temperature plunges again in the mesosphere, making the mesopause (~85 km) the coldest region of Earth’s atmosphere. Though thin, this layer is dense enough to heat and vaporize most incoming meteoroids.',
    },
    {
      id: 'thermosphere',
      name: 'Thermosphere',
      hint: '85–600 km',
      meshes: ['Thermosphere'],
      anchor: [1.24, 1.0, 0.45],
      facts: [
        {label: 'Altitude', value: '85–600 km'},
        {label: 'Kinetic temp', value: '500–1,500+ °C'},
        {label: 'Orbits', value: 'ISS at ≈ 408 km'},
      ],
      notes:
        'Oxygen and nitrogen absorb high-energy extreme-UV and X-ray radiation here, ionizing atoms (forming the ionosphere) and raising molecular speeds to >1,000 °C. Guided along magnetic field lines near the poles, solar particles spark glowing aurorae, while the International Space Station orbits at ~408 km.',
    },
    {
      id: 'exosphere',
      name: 'Exosphere',
      hint: '> 600 km',
      meshes: ['Exosphere'],
      anchor: [-1.24, 1.72, 0.45],
      facts: [
        {label: 'Altitude', value: '≈ 600–10,000 km'},
        {label: 'Gases', value: 'sparse H and He'},
      ],
      notes:
        'The exosphere is the outermost fringe where the atmosphere fades into interplanetary space. Gas atoms are so far apart they rarely collide, and the fastest light atoms (hydrogen and helium) can escape Earth’s gravity.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the atmospheric layer that holds ~75–80% of the air’s mass and nearly all clouds and weather.',
      answer: 'troposphere',
      explain: 'Heated from below by Earth’s surface, the troposphere overturns continuously and holds almost all water vapor.',
    },
    {
      kind: 'choice',
      prompt: 'Why does temperature rise with altitude in the stratosphere?',
      options: [
        'Friction from burning meteors',
        'Ozone (O₃) absorbs solar ultraviolet radiation',
        'Cumulus clouds trap infrared heat',
        'Gravity increases sharply above 12 km',
      ],
      answer: 1,
      explain: 'Stratospheric ozone absorbs UV-B and UV-C photons, releasing thermal energy and creating a temperature inversion.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the coldest atmospheric layer, where most incoming meteors vaporize.',
      answer: 'mesosphere',
      explain: 'Temperatures plunge to ~−90 °C at the top of the mesosphere, and atmospheric drag ablates incoming meteoroids.',
    },
    {
      kind: 'choice',
      prompt: 'At roughly what altitude does the International Space Station orbit inside the thermosphere?',
      options: ['~12 km', '~50 km', '~408 km', '~3,500 km'],
      answer: 2,
      explain: 'The ISS orbits at roughly 408 km altitude, well inside the thermosphere (85–600 km).',
    },
    {
      kind: 'type',
      prompt: 'Why does the thermosphere feel freezing cold to an astronaut even though gas temperatures exceed 1,000 °C?',
      answer: 'The air density is near-vacuum, so far too few fast-moving gas molecules collide with an object to transfer noticeable heat.',
      explain: 'Temperature measures average molecular kinetic energy, not total heat content—in ultra-thin air, heat transfer by collision is negligible.',
    },
  ],
};
