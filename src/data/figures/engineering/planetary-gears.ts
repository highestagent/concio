import type {Figure} from '../../types';

// Units: schematic mm (module m = 4.5 mm scaled to 0.045 units/tooth).
// Tooth counts: Z_sun = 16, Z_planet = 8, Z_ring = 32 (Z_ring = Z_sun + 2*Z_planet;
// (Z_sun + Z_ring) / 3 = 16 integer assembly condition for 3 planets at 120 deg).
const script = String.raw`
const M = 0.045;
const Z_SUN = 16, Z_PLANET = 8, Z_RING = 32;
const R_SUN = Z_SUN * M;       // 0.72
const R_PLANET = Z_PLANET * M; // 0.36
const R_CARRIER = R_SUN + R_PLANET; // 1.08
const R_RING = Z_RING * M;     // 1.44

// Sun gear (hub + 16 radial teeth) at z = 0.
const sunHub = addMesh('SunGear', new THREE.CylinderGeometry(R_SUN - 0.05, R_SUN - 0.05, 0.34, 32),
  material(0xd97a3a, { metalness: 0.55, roughness: 0.35 }), [0, 0, 0]);
sunHub.rotation.x = Math.PI / 2;
for (let k = 0; k < Z_SUN; k++) {
  const a = (k * 2 * Math.PI) / Z_SUN;
  const t = box('SunGear_T_' + k, [(R_SUN + 0.01) * Math.cos(a), (R_SUN + 0.01) * Math.sin(a), 0], [0.13, 0.11, 0.32], 0xd97a3a, { metalness: 0.55, roughness: 0.35 });
  t.rotation.z = a;
}

// 3 Planet gears spaced 120 deg apart; tooth phase pi/Z_PLANET aligns every planet cleanly.
for (let i = 0; i < 3; i++) {
  const tc = (i * 2 * Math.PI) / 3;
  const cx = R_CARRIER * Math.cos(tc), cy = R_CARRIER * Math.sin(tc);
  const pHub = addMesh('PlanetGear_' + (i + 1), new THREE.CylinderGeometry(R_PLANET - 0.04, R_PLANET - 0.04, 0.32, 24),
    material(0x3b6fd9, { metalness: 0.45, roughness: 0.38 }), [cx, cy, 0]);
  pHub.rotation.x = Math.PI / 2;
  for (let k = 0; k < Z_PLANET; k++) {
    const a = (k * 2 * Math.PI) / Z_PLANET + Math.PI / Z_PLANET;
    const t = box('PlanetGear_' + (i + 1) + '_T_' + k,
      [cx + (R_PLANET + 0.01) * Math.cos(a), cy + (R_PLANET + 0.01) * Math.sin(a), 0],
      [0.12, 0.105, 0.30], 0x3b6fd9, { metalness: 0.45, roughness: 0.38 });
    t.rotation.z = a;
  }
}

// Outer Ring gear (translucent housing ring + 32 inward teeth).
ring('RingGear', [0, 0, 0], R_RING + 0.22, [0, 0, 1], 0.14, 0x5f6a66, { material: translucent(0x5f6a66, 0.45) });
for (let k = 0; k < Z_RING; k++) {
  const a = (k * 2 * Math.PI) / Z_RING;
  const t = box('RingGear_T_' + k, [(R_RING + 0.02) * Math.cos(a), (R_RING + 0.02) * Math.sin(a), 0], [0.14, 0.11, 0.30], 0x5f6a66, { metalness: 0.4, roughness: 0.45 });
  t.rotation.z = a;
}

// Triangular planet carrier spider in front (+Z) with pins entering the planet hubs.
const cHub = addMesh('Carrier_Hub', new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24),
  material(0x4fae5c, { metalness: 0.35, roughness: 0.45 }), [0, 0, 0.36]);
cHub.rotation.x = Math.PI / 2;
const armPts = [];
for (let i = 0; i < 3; i++) {
  const tc = (i * 2 * Math.PI) / 3;
  const p = [R_CARRIER * Math.cos(tc), R_CARRIER * Math.sin(tc), 0.36];
  armPts.push(p);
  bond('Carrier_Arm_' + (i + 1), [0, 0, 0.36], p, 0.075, 0x4fae5c);
  cylinder('Carrier_Pin_' + (i + 1), [p[0], p[1], -0.14], p, 0.09, 0x4fae5c, { metalness: 0.4 });
}
for (let i = 0; i < 3; i++) {
  bond('Carrier_Rim_' + (i + 1), armPts[i], armPts[(i + 1) % 3], 0.055, 0x4fae5c);
}

// Coaxial input (sun, -Z) and output (carrier, +Z) drive shafts.
cylinder('Shaft_In', [0, 0, -0.95], [0, 0, -0.15], 0.14, 0x8e9894, { metalness: 0.6, roughness: 0.3 });
cylinder('Shaft_Out', [0, 0, 0.42], [0, 0, 1.15], 0.14, 0x8e9894, { metalness: 0.6, roughness: 0.3 });
`;

export const planetaryGears: Figure = {
  id: 'planetary-gears',
  number: 38,
  title: 'Planetary gear train',
  subject: 'Engineering',
  caption: 'Epicyclic train · 16 : 8 : 32 teeth',
  verified: true,
  cameraOrbit: '24deg 18deg auto',
  script,
  parts: [
    {
      id: 'sun-gear',
      name: 'Sun gear',
      hint: '16 teeth · in',
      meshes: ['SunGear'],
      facts: [
        {label: 'Teeth (Z_s)', value: '16'},
        {label: 'Role', value: 'high-speed input'},
        {label: 'Mesh partner', value: '3 planet gears'},
      ],
      notes:
        'The central sun gear drives the train when the outer ring gear is held stationary. Because it is smaller than the ring gear, each full turn of the sun advances the planet carrier by only a fraction of a turn, multiplying output torque.',
    },
    {
      id: 'planet-gears',
      name: 'Planet gears ×3',
      hint: '3 × 8 teeth',
      meshes: ['PlanetGear'],
      facts: [
        {label: 'Teeth (Z_p)', value: '8 each'},
        {label: 'Spacing', value: '120° apart'},
        {label: 'Motion', value: 'spin & orbit'},
      ],
      notes:
        'Three identical planet gears sit 120° apart between the sun and the ring gear, sharing the transmitted torque across three parallel mesh paths. Each planet spins about its own carrier pin while simultaneously orbiting the central axis.',
    },
    {
      id: 'ring-gear',
      name: 'Outer ring gear',
      hint: '32 teeth · fix',
      meshes: ['RingGear'],
      facts: [
        {label: 'Teeth (Z_r)', value: '32 (internal)'},
        {label: 'Constraint', value: 'Z_r = Z_s + 2·Z_p'},
        {label: 'Role', value: 'reaction annulus'},
      ],
      notes:
        'The ring gear (annulus) has inward-facing teeth that satisfy the geometric relation Z_r = Z_s + 2·Z_p. Holding the ring gear fixed gives a reduction ratio of (Z_s + Z_r) / Z_s = (16 + 32) / 16 = 3 : 1 from sun to carrier.',
    },
    {
      id: 'carrier',
      name: 'Planet carrier spider',
      hint: 'output spider',
      meshes: ['Carrier'],
      facts: [
        {label: 'Pins', value: '3 symmetric'},
        {label: 'Torque ratio', value: '3 : 1 (ring fixed)'},
        {label: 'Assembly rule', value: '(Z_s + Z_r)/3 = int'},
      ],
      notes:
        'The triangular carrier spider holds the three planet pins at fixed 120° angles and sums their orbital forces onto the output shaft. Because the radial forces from the three planets cancel at the center, bearing loads remain balanced.',
    },
    {
      id: 'shaft',
      name: 'Coaxial input & output shafts',
      hint: 'coaxial drive',
      meshes: ['Shaft'],
      anchor: [0, 0.18, 1.05],
      facts: [
        {label: 'Alignment', value: 'collinear axis'},
        {label: 'Direction', value: 'same rotation sense'},
        {label: 'Advantage', value: 'compact high torque'},
      ],
      notes:
        'Unlike a single pair of spur gears, a planetary train places both input and output shafts on the exact same centerline. This coaxial layout packs high gear reduction into a compact cylindrical housing—widely used in automatic transmissions and wind turbines.',
    },
  ],
  layers: [
    {label: 'Sun & shafts', meshes: ['SunGear', 'Shaft']},
    {label: 'Planets & carrier', meshes: ['PlanetGear', 'Carrier']},
    {label: 'Outer ring gear', meshes: ['RingGear']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the gear with inward-facing teeth that encloses the whole train.',
      answer: 'ring-gear',
      explain: 'The outer ring gear (annulus) has internal teeth satisfying Z_r = Z_s + 2·Z_p.',
    },
    {
      kind: 'choice',
      prompt: 'With Z_s = 16 and Z_r = 32, what is the speed reduction ratio from the sun input to the carrier output when the ring is held fixed?',
      options: ['2 : 1', '3 : 1', '4 : 1', '1.5 : 1'],
      answer: 1,
      explain: 'The fixed-ring ratio is 1 + Z_r / Z_s = 1 + 32/16 = 3 : 1.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the frame that connects the three planet pins to the output shaft.',
      answer: 'carrier',
      explain: 'The planet carrier spider holds the planet axles 120° apart and delivers combined orbital torque to the output shaft.',
    },
    {
      kind: 'choice',
      prompt: 'Which condition must tooth counts satisfy so that 3 equally spaced planets mesh with both sun and ring?',
      options: [
        'Z_r = Z_s + Z_p',
        '(Z_s + Z_r) / 3 must be an integer',
        'Z_p must be a prime number',
        'Z_s must equal Z_r',
      ],
      answer: 1,
      explain: 'For N equally spaced planets, (Z_s + Z_r) / N must be an integer so all planets align simultaneously with teeth on both gears.',
    },
    {
      kind: 'type',
      prompt: 'Why can a planetary gear train transmit more torque for its size than a simple two-gear spur pair?',
      answer: 'Torque is shared simultaneously across multiple planet meshes around the sun, and radial forces cancel symmetrically.',
      explain: 'Sharing load across three parallel gear meshes reduces tooth stress while balancing radial bearing loads.',
    },
  ],
};
