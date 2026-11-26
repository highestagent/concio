import type {Figure} from '../../types';

// Units: schematic globe (Earth radius = 0.92 units; obliquity = 23.4° from ecliptic normal).
// Key textbook values: axial tilt 23.44°, orbital distance 1 AU (≈ 1.496e8 km),
// precession period ≈ 25,772 yr. Parallel rays represent 1 AU solar incidence.
const script = String.raw`
const TILT = 23.4 * Math.PI / 180;
const axisDir = [Math.sin(TILT), Math.cos(TILT), 0];

sphere('Earth', [0, 0, 0], 0.92, 0x3b6fd9, { roughness: 0.5 });
sphere('Earth_northCap', along([0, 0, 0], axisDir, 0.83), 0.24, 0xf4f5f4);
sphere('Earth_southCap', along([0, 0, 0], axisDir, -0.83), 0.24, 0xf4f5f4);

cylinder('SpinAxis', along([0, 0, 0], axisDir, -1.55), along([0, 0, 0], axisDir, 1.55), 0.032, 0x3d4643);
sphere('SpinAxis_pole', along([0, 0, 0], axisDir, 1.58), 0.06, 0x3d4643);

disc('EquatorialPlane', [0, 0, 0], 1.55, axisDir, 0x3b6fd9, 0.22);
ring('EquatorialPlane_rim', [0, 0, 0], 1.55, axisDir, 0.015, 0x3b6fd9);

ring('EclipticPlane', [0, 0, 0], 2.05, [0, 1, 0], 0.024, 0x46514d);
disc('EclipticPlane_disc', [0, 0, 0], 2.05, [0, 1, 0], 0x9aa3a0, 0.08);

cylinder('TiltAngle_ref', [0, 0.92, 0], [0, 1.62, 0], 0.014, 0x5f6a66);
arc('TiltAngle', [0, 0, 0], [0, 1, 0], axisDir, 1.32, 0xf04a0e);

const rayOffsets = [
  [0.65, 0], [0.22, 0.35], [0, 0], [-0.22, -0.35], [-0.65, 0],
];
rayOffsets.forEach(([y, z], i) => {
  arrow('SunRays_' + (i + 1), [2.65, y, z], [1.25, y, z], 0xf0ad4e, 0.034);
});
`;

export const axialTilt: Figure = {
  id: 'axial-tilt',
  number: 28,
  title: 'Axial tilt & seasons',
  subject: 'Earth science',
  caption: '23.4° obliquity · ecliptic · sunlight',
  verified: true,
  script,
  cameraOrbit: '20deg 16deg auto',
  layers: [
    {label: 'Reference planes', meshes: ['EquatorialPlane', 'EclipticPlane']},
    {label: 'Spin axis & tilt', meshes: ['SpinAxis', 'TiltAngle']},
    {label: 'Sunlight rays', meshes: ['SunRays']},
  ],
  parts: [
    {
      id: 'earth',
      name: 'Tilted Earth',
      hint: '23.4° tilt',
      meshes: ['Earth'],
      anchor: [-0.62, -0.35, 0.72],
      facts: [
        {label: 'Obliquity', value: '23.44°'},
        {label: 'Rotation period', value: '23 h 56 m (sidereal)'},
        {label: 'Solar distance', value: '≈ 1 AU (1.496×10⁸ km)'},
      ],
      notes:
        'Earth rotates once a day around a spin axis tilted 23.4° relative to the perpendicular to its orbit. Because the axis keeps pointing toward roughly the same direction in space (near Polaris) throughout the year, opposite hemispheres lean toward the Sun six months apart.',
    },
    {
      id: 'spin-axis',
      name: 'Spin axis',
      hint: 'N–S pole',
      meshes: ['SpinAxis'],
      anchor: [0.64, 1.5, 0.08],
      facts: [
        {label: 'North star', value: 'Polaris (≈ 0.7° off)'},
        {label: 'Precession', value: '≈ 25,772 yr cycle'},
      ],
      notes:
        'The spin axis passes through the geographic North and South Poles. As Earth orbits the Sun, the axis remains nearly parallel to itself, shifting only slowly over a 25,772-year precession cycle.',
    },
    {
      id: 'equatorial-plane',
      name: 'Equatorial plane',
      hint: '0° latitude',
      meshes: ['EquatorialPlane'],
      anchor: [-1.42, 0.62, 0.22],
      facts: [
        {label: 'Latitude', value: '0°'},
        {label: 'Tilt to ecliptic', value: '23.4°'},
      ],
      notes:
        'The equatorial plane is perpendicular to Earth’s spin axis at 0° latitude. When the Sun passes directly across this plane twice a year, day and night are nearly equal everywhere—the vernal and autumnal equinoxes.',
    },
    {
      id: 'ecliptic-plane',
      name: 'Ecliptic plane',
      hint: 'orbital plane',
      meshes: ['EclipticPlane'],
      anchor: [-1.72, -0.04, 1.05],
      facts: [
        {label: 'Definition', value: 'Earth’s orbital plane'},
        {label: 'Orbital eccentricity', value: '0.0167'},
      ],
      notes:
        'The ecliptic plane is the flat plane traced by Earth’s orbit around the Sun. Earth’s orbit is nearly circular (eccentricity 0.0167), so distance changes from perihelion to aphelion are too small to drive the seasons.',
    },
    {
      id: 'tilt-angle',
      name: 'Axial tilt arc',
      hint: '23.4°',
      meshes: ['TiltAngle'],
      anchor: [0.28, 1.36, 0.08],
      facts: [
        {label: 'Current obliquity', value: '23.4°'},
        {label: 'Milankovitch range', value: '22.1°–24.5°'},
      ],
      notes:
        'This 23.4° angle between the ecliptic normal and Earth’s spin axis controls how high the Sun climbs in the sky. Larger tilt angles (up to 24.5° over a 41,000-year cycle) bring warmer summers and colder winters at high latitudes.',
    },
    {
      id: 'sun-rays',
      name: 'Incoming sunlight',
      hint: 'parallel rays',
      meshes: ['SunRays'],
      anchor: [2.1, 0.68, 0.08],
      facts: [
        {label: 'Solar constant', value: '≈ 1,361 W/m²'},
        {label: 'Subsolar range', value: '23.4° N to 23.4° S'},
      ],
      notes:
        'Because the Sun is 150 million km away, sunlight reaches Earth as nearly parallel rays. In the orientation shown, the Northern Hemisphere leans toward the rays, concentrating solar energy per square meter and lengthening daylight (June solstice).',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the flat reference plane defined by Earth’s orbit around the Sun.',
      answer: 'ecliptic-plane',
      explain: 'The ecliptic plane is the plane of Earth’s orbit around the Sun, inclined 23.4° to the celestial equator.',
    },
    {
      kind: 'choice',
      prompt: 'What is Earth’s current axial tilt (obliquity) relative to the ecliptic normal?',
      options: ['0°', '5.1°', '23.4°', '45.0°'],
      answer: 2,
      explain: 'Earth’s spin axis is tilted about 23.44° from perpendicular to its orbital plane.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the parallel energy arrows arriving from the Sun.',
      answer: 'sun-rays',
      explain: 'Because Earth is ~1 AU from the Sun, incoming solar rays arrive virtually parallel.',
    },
    {
      kind: 'choice',
      prompt: 'With the Northern Hemisphere tilted toward the incoming rays as shown, which season is occurring there?',
      options: ['Winter', 'Spring', 'Summer', 'Autumn'],
      answer: 2,
      explain: 'Leaning toward the Sun gives the Northern Hemisphere higher solar angles and longer days—boreal summer.',
    },
    {
      kind: 'type',
      prompt: 'Why does axial tilt cause seasons rather than Earth’s changing distance from the Sun?',
      answer: 'Tilt changes the angle of sunlight hitting each hemisphere and the length of daylight, whereas Earth’s orbit is nearly circular so distance changes are too small to cause seasons.',
      explain: 'Steeper solar angles concentrate energy onto a smaller surface area and lengthen daytime, while orbital distance varies by only ~3.3%.',
    },
  ],
};
