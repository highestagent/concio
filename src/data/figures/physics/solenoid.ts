import type {Figure} from '../../types';

// Units: schematic spatial scale (solenoid length L = 2.4 units along X, radius R = 0.68, N = 8.5 turns).
// Ideal long-solenoid interior field B = μ₀ n I (amplified by relative permeability μ_r with iron core),
// where n = N / L is turns per unit length and μ₀ = 4π × 10^-7 T·m/A.
const script = String.raw`
const R = 0.68, L = 2.4, TURNS = 8.5;
const helixPts = [];
const STEPS = 170;
for (let i = 0; i <= STEPS; i++) {
  const f = i / STEPS;
  const a = f * TURNS * 2 * Math.PI;
  helixPts.push([-L / 2 + L * f, R * Math.sin(a), -R * Math.cos(a)]);
}
tube('CopperCoil', helixPts, 0.042, 0xd97a3a, { roughness: 0.35, metalness: 0.45 });

// Translucent ferromagnetic core so interior B-field arrows remain clearly visible.
cylinder('IronCore', [-1.42, 0, 0], [1.42, 0, 0], 0.42, 0x7a8581, {
  transparent: true, opacity: 0.34, depthWrite: false, roughness: 0.35, metalness: 0.35,
});

// Input lead enters upward on back (-Z) at x = -1.2; output exits downward on front (+Z) at x = +1.2.
cylinder('CurrentLead_in', [-1.2, -1.3, -R], [-1.2, 0, -R], 0.04, 0xd97a3a);
arrow('CurrentLead_arrowIn', [-1.2, -1.25, -R], [-1.2, -0.45, -R], 0xf0ad4e, 0.036);
cylinder('CurrentLead_out', [1.2, 0, R], [1.2, -1.3, R], 0.04, 0xd97a3a);
arrow('CurrentLead_arrowOut', [1.2, -0.45, R], [1.2, -1.25, R], 0xf0ad4e, 0.036);

// Uniform interior B-field pointing +X by the right-hand grip rule.
[[0, 0], [0.18, 0.12], [-0.18, -0.12]].forEach(([oy, oz], i) => {
  arrow('InteriorField_' + (i + 1), [-1.28, oy, oz], [1.28, oy, oz], 0x3b6fd9, 0.03);
});

// Exterior return flux loops arching above (+Y) and below (-Y), pointing -X at apex.
for (const sign of [1, -1]) {
  const pts = [];
  for (let s = 0; s <= 28; s++) {
    const t = (s / 28) * Math.PI;
    pts.push([1.32 * Math.cos(t), sign * (0.14 + 1.32 * Math.sin(t)), 0]);
  }
  tube('ExteriorReturn_loop' + (sign > 0 ? 1 : 2), pts, 0.022, 0x4fae5c);
  arrow('ExteriorReturn_arrow' + (sign > 0 ? 1 : 2), [0.22, sign * 1.46, 0], [-0.22, sign * 1.46, 0], 0x2c6b33, 0.032);
}
`;

export const solenoid: Figure = {
  id: 'solenoid',
  number: 22,
  title: 'Solenoid electromagnet',
  subject: 'Physics',
  caption: 'B = μ₀nI · uniform core field',
  verified: true,
  script,
  cameraOrbit: '24deg 20deg auto',
  parts: [
    {
      id: 'copper-coil',
      name: 'Helical copper coil',
      hint: 'N = 8.5 turns',
      meshes: ['CopperCoil'],
      anchor: [0.0, 0.72, 0.25],
      facts: [
        {label: 'Turn density', value: 'n = N / L'},
        {label: 'Air-core field', value: 'B = μ₀ n I'},
        {label: 'Permeability μ₀', value: '4π × 10⁻⁷ T·m/A'},
      ],
      notes:
        'A tightly wound helical coil stacks the magnetic fields of many circular current loops in series. Inside a long solenoid, the radial components cancel and the axial field adds up to a nearly uniform B = μ₀nI.',
    },
    {
      id: 'iron-core',
      name: 'Ferromagnetic iron core',
      hint: 'μ_r >> 1',
      meshes: ['IronCore'],
      anchor: [-1.35, 0.44, 0.15],
      facts: [
        {label: 'Material', value: 'soft iron (μ_r ~ 10³)'},
        {label: 'Effect on B', value: 'B = μ_r μ₀ n I'},
      ],
      notes:
        'Inserting a soft iron core aligns its magnetic domains with the coil’s field, multiplying the total magnetic flux density by hundreds or thousands of times without increasing the current. Soft iron loses most of its magnetization when current stops.',
    },
    {
      id: 'current-leads',
      name: 'Current leads (I)',
      hint: 'I (amps)',
      meshes: ['CurrentLead'],
      anchor: [1.22, -0.92, 0.72],
      facts: [
        {label: 'SI unit', value: 'ampere (A = C/s)'},
        {label: 'Right-hand rule', value: 'fingers I → thumb B'},
      ],
      notes:
        'Current enters up the back of the coil and flows down the front loops before exiting. Curling the fingers of your right hand in the direction of conventional current I makes your thumb point along the interior magnetic field (+x).',
    },
    {
      id: 'interior-field',
      name: 'Uniform interior B-field',
      hint: 'uniform B',
      meshes: ['InteriorField'],
      anchor: [1.2, 0.08, 0.08],
      facts: [
        {label: 'Uniformity', value: 'constant across core'},
        {label: 'Independence', value: 'independent of radius'},
      ],
      notes:
        'Deep inside the solenoid, magnetic field lines are straight, parallel, and evenly spaced, showing a uniform field strength. Doubling either the current I or the winding density n doubles the interior field B.',
    },
    {
      id: 'exterior-loops',
      name: 'Exterior return loops',
      hint: 'return flux',
      meshes: ['ExteriorReturn'],
      anchor: [0.0, 1.52, 0.05],
      facts: [
        {label: 'Exterior B', value: 'much weaker than core'},
        {label: 'Flux closure', value: 'same as bar magnet'},
      ],
      notes:
        'Outside the solenoid, field lines spread wide through a much larger volume as they loop back from the north end (+x) to the south end (−x). Because the same total flux spreads over a huge area, the exterior field is weak.',
    },
  ],
  layers: [
    {label: 'Iron core', meshes: ['IronCore']},
    {label: 'Interior B-field', meshes: ['InteriorField']},
    {label: 'Exterior return loops', meshes: ['ExteriorReturn']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the part inside the windings that amplifies the magnetic field by aligning its domains.',
      answer: 'iron-core',
      explain:
        'The ferromagnetic iron core has a high relative permeability μ_r, dramatically boosting the total magnetic flux inside the coil.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the parallel field lines where magnetic field strength is strongest and uniform.',
      answer: 'interior-field',
      explain:
        'Inside the solenoid core, the contributions from every loop add constructively to create a strong, uniform axial field.',
    },
    {
      kind: 'choice',
      prompt: 'If you double the number of turns N while keeping length L and current I fixed, what happens to the interior field B?',
      options: ['Halves', 'Stays the same', 'Doubles', 'Quadruples'],
      answer: 2,
      explain:
        'Since B = μ₀(N/L)I, doubling N doubles the turn density n and therefore doubles B.',
    },
    {
      kind: 'choice',
      prompt: 'Why is the magnetic field much weaker outside an ideal solenoid than inside?',
      options: [
        'Current flows only on the inside surface',
        'Return flux lines spread over a much larger cross-sectional area',
        'The iron core blocks all external flux',
        'Exterior magnetic monopoles cancel it',
      ],
      answer: 1,
      explain:
        'Total flux Φ is conserved, but outside the solenoid the field lines spread over an unbounded region, making flux density B small.',
    },
    {
      kind: 'type',
      prompt: 'How does reversing the battery polarity (reversing current I) affect the solenoid’s poles?',
      answer:
        'Reversing the current flips the direction of the interior and exterior magnetic field lines, swapping the north and south poles of the electromagnet.',
      explain:
        'By the right-hand rule, reversing current direction reverses B everywhere, interchanging the north and south ends.',
    },
  ],
};
