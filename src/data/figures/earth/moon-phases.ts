import type {Figure} from '../../types';

// Units: schematic orbital view (not to scale; Earth radius = 0.36, lunar orbit radius = 1.95).
// Key textbook values: lunar orbital inclination ~5.14° to ecliptic, synodic month ~29.53 days
// (sidereal ~27.32 days), Earth umbra length ~1.38e6 km (Earth–Moon mean distance ~384,400 km).
const script = String.raw`
const INC = 5.1 * Math.PI / 180;
const orbitNormal = [-Math.sin(INC), Math.cos(INC), 0];

sphere('Earth', [0, 0, 0], 0.36, 0x3b6fd9, { roughness: 0.5 });

[-0.85, -0.3, 0.3, 0.85].forEach((z, i) => {
  arrow('Sunlight_' + (i + 1), [-3.1, 0, z], [-2.35, 0, z], 0xf0ad4e, 0.032);
});

ring('LunarOrbit', [0, 0, 0], 1.95, orbitNormal, 0.018, 0x5f6a66);

const R = 1.95;
const phases = [
  ['New',      [-R * Math.cos(INC), -R * Math.sin(INC), 0]],
  ['FirstQ',   [0, 0, R]],
  ['Full',     [R * Math.cos(INC), R * Math.sin(INC), 0]],
  ['ThirdQ',   [0, 0, -R]],
];
for (const [tag, pos] of phases) {
  const lit = new THREE.SphereGeometry(0.18, 28, 20, -Math.PI / 2, Math.PI);
  const dark = new THREE.SphereGeometry(0.18, 28, 20, Math.PI / 2, Math.PI);
  addMesh('Moon_' + tag + '_lit', lit, material(0xf4f5f4, { roughness: 0.8 }), pos);
  addMesh('Moon_' + tag + '_dark', dark, material(0x2c3330, { roughness: 0.9 }), pos);
}

const umbra = addMesh(
  'Umbra',
  new THREE.ConeGeometry(0.36, 2.55, 32, 1, true),
  translucent(0x101614, 0.34),
  [1.275, 0, 0]
);
__orient(umbra, __UP, [1, 0, 0]);
`;

export const moonPhases: Figure = {
  id: 'moon-phases',
  number: 35,
  title: 'Moon phases & eclipses',
  subject: 'Earth science',
  caption: '29.5-day cycle · 5.1° orbit · umbra',
  verified: true,
  script,
  cameraOrbit: '28deg 26deg auto',
  layers: [
    {label: 'Sunlight & shadow', meshes: ['Sunlight', 'Umbra']},
    {label: 'Lunar orbit', meshes: ['LunarOrbit']},
    {label: 'Moon phases', meshes: ['Moon']},
  ],
  parts: [
    {
      id: 'earth',
      name: 'Earth',
      hint: 'center body',
      meshes: ['Earth'],
      anchor: [0, -0.44, 0.32],
      facts: [
        {label: 'Mean Moon distance', value: '≈ 384,400 km'},
        {label: 'Diameter ratio', value: 'Earth ≈ 3.7 × Moon'},
      ],
      notes:
        'Earth sits at the center of the Moon’s elliptical orbit, roughly 384,400 km away on average. Every Moon phase we see depends on the angle between the Sun, Earth, and Moon.',
    },
    {
      id: 'sunlight',
      name: 'Incoming sunlight',
      hint: 'parallel rays',
      meshes: ['Sunlight'],
      anchor: [-2.75, 0.25, 0.85],
      facts: [
        {label: 'Illuminated half', value: 'always 50% of Moon'},
        {label: 'Direction', value: 'from the Sun (−X)'},
      ],
      notes:
        'Incoming parallel sunlight always illuminates the Sun-facing hemisphere of both Earth and the Moon. The Moon’s dark side is simply its night hemisphere, not Earth’s shadow.',
    },
    {
      id: 'lunar-orbit',
      name: 'Inclined lunar orbit',
      hint: '5.1° tilt',
      meshes: ['LunarOrbit'],
      anchor: [-1.15, 0.16, 1.58],
      facts: [
        {label: 'Inclination', value: '≈ 5.14° to ecliptic'},
        {label: 'Sidereal month', value: '27.32 days'},
      ],
      notes:
        'The Moon’s orbital plane is tilted about 5.1° relative to Earth’s orbital plane (the ecliptic). Because of this tilt, the Moon usually passes slightly above or below Earth’s shadow at Full Moon and above or below the Sun at New Moon.',
    },
    {
      id: 'moon-phases',
      name: 'Moon phases (×4)',
      hint: '29.5-day cycle',
      meshes: ['Moon'],
      anchor: [0, 0.3, 1.95],
      facts: [
        {label: 'Synodic month', value: '29.53 days'},
        {label: 'Key phases', value: 'New, 1st Q, Full, 3rd Q'},
      ],
      notes:
        'As the Moon orbits counterclockwise (viewed from above the North Pole), we see changing fractions of its sunlit half: dark New Moon toward the Sun, half-lit First Quarter, fully lit Full Moon opposite the Sun, and half-lit Third Quarter. Completing one full phase cycle takes 29.53 days.',
    },
    {
      id: 'umbra',
      name: 'Earth’s umbra cone',
      hint: 'total shadow',
      meshes: ['Umbra'],
      anchor: [1.35, -0.22, 0.25],
      facts: [
        {label: 'Umbra length', value: '≈ 1.38 × 10⁶ km'},
        {label: 'Condition', value: 'Full Moon at ecliptic node'},
      ],
      notes:
        'Earth casts a tapering conical core shadow called the umbra away from the Sun, extending ~1.38 million km into space—well past the Moon’s orbit. A total lunar eclipse happens only when a Full Moon coincides with an orbital node and passes straight through this umbra.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap Earth’s dark inner shadow cone that causes a total lunar eclipse when the Full Moon crosses it.',
      answer: 'umbra',
      explain: 'The umbra is the central region of total shadow behind Earth; Full Moon enters it only near an orbital node.',
    },
    {
      kind: 'choice',
      prompt: 'Why do solar and lunar eclipses not occur every single month?',
      options: [
        'The Moon pauses at quarter phases',
        'The Moon’s orbit is tilted ~5.1° to the ecliptic plane',
        'Earth’s umbra disappears in summer',
        'Sunlight curves around Earth during Full Moon',
      ],
      answer: 1,
      explain: 'Because of the ~5.1° inclination, the Moon usually misses Earth’s shadow at Full Moon and the Sun at New Moon.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the tilted orbital path along which the Moon completes one phase cycle every 29.5 days.',
      answer: 'lunar-orbit',
      explain: 'The lunar orbit is inclined 5.14° to Earth’s orbital plane around the Sun.',
    },
    {
      kind: 'choice',
      prompt: 'Which Moon phase occurs when the Moon sits between Earth and the Sun with its unlit side facing Earth?',
      options: ['Full Moon', 'First Quarter', 'New Moon', 'Third Quarter'],
      answer: 2,
      explain: 'At New Moon, the sunlit hemisphere faces away from Earth toward the Sun.',
    },
    {
      kind: 'type',
      prompt: 'Why does the Moon appear to change shape over a 29.5-day synodic month?',
      answer: 'Half of the Moon is always lit by the Sun, and as the Moon orbits Earth we view that sunlit hemisphere from continuously changing angles.',
      explain: 'Moon phases result from viewing geometry, not from Earth’s shadow falling on the Moon.',
    },
  ],
};
