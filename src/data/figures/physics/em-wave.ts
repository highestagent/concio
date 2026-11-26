import type {Figure} from '../../types';

// Units: schematic spatial scale (wavelength λ = 2.4 units along +X, amplitude A = 0.85).
// In vacuum, c = λf ≈ 3.00 × 10^8 m/s, E and B oscillate in phase perpendicular to k, and E = cB.
const script = String.raw`
const L = 2.4, A = 0.85, STEPS = 64;
const ePts = [], bPts = [];
for (let i = 0; i <= STEPS; i++) {
  const x = -2.4 + (4.8 * i) / STEPS;
  const s = Math.sin((2 * Math.PI * (x + 2.4)) / L);
  ePts.push([x, A * s, 0]);
  bPts.push([x, 0, A * s]);
}

arrow('PropagationAxis', [-2.6, 0, 0], [2.7, 0, 0], 0x3d4643, 0.028);
tube('ElectricWave', ePts, 0.042, 0xd9534f);
tube('MagneticWave', bPts, 0.042, 0x3b6fd9);

for (let i = 1; i <= 15; i++) {
  const x = -2.4 + (4.8 * i) / 16;
  const s = Math.sin((2 * Math.PI * (x + 2.4)) / L);
  if (Math.abs(s) < 0.45) continue;
  arrow('ElectricVector_' + i, [x, 0, 0], [x, A * s, 0], 0xd9534f, 0.02);
  arrow('MagneticVector_' + i, [x, 0, 0], [x, 0, A * s], 0x3b6fd9, 0.02);
}

// One wavelength λ between adjacent crests at x = -1.8 and x = +0.6.
bond('WavelengthBar', [-1.8, 1.15, 0], [0.6, 1.15, 0], 0.028, 0x4fae5c);
sphere('WavelengthEnd_1', [-1.8, 1.15, 0], 0.07, 0x4fae5c);
sphere('WavelengthEnd_2', [0.6, 1.15, 0], 0.07, 0x4fae5c);
cylinder('WavelengthTick_1', [-1.8, 0.88, 0], [-1.8, 1.15, 0], 0.014, 0x8e9894);
cylinder('WavelengthTick_2', [0.6, 0.88, 0], [0.6, 1.15, 0], 0.014, 0x8e9894);
`;

export const emWave: Figure = {
  id: 'em-wave',
  number: 17,
  title: 'Electromagnetic wave',
  subject: 'Physics',
  caption: 'Transverse E and B fields · in phase',
  verified: true,
  script,
  cameraOrbit: '24deg 20deg auto',
  parts: [
    {
      id: 'electric-field',
      name: 'Electric field (E)',
      hint: 'vertical · V/m',
      meshes: ['ElectricWave', 'ElectricVector'],
      anchor: [-1.8, 0.92, 0.08],
      facts: [
        {label: 'Orientation', value: '⊥ to B and k'},
        {label: 'SI unit', value: 'V/m (or N/C)'},
        {label: 'Ratio to B', value: 'E₀ = c B₀'},
      ],
      notes:
        'The electric field oscillates vertically in the xy-plane. In a vacuum, a changing electric field induces a magnetic field at right angles to it, sustaining the wave without a medium.',
    },
    {
      id: 'magnetic-field',
      name: 'Magnetic field (B)',
      hint: 'horizontal · T',
      meshes: ['MagneticWave', 'MagneticVector'],
      anchor: [-0.6, 0.08, -0.92],
      facts: [
        {label: 'Orientation', value: '⊥ to E and k'},
        {label: 'SI unit', value: 'tesla (T)'},
        {label: 'Phase with E', value: 'in phase (0°)'},
      ],
      notes:
        'The magnetic field oscillates horizontally in the xz-plane, reaching its crests and zero crossings at the exact same positions and times as E. Because E and B are in phase, energy flows continuously forward.',
    },
    {
      id: 'propagation-axis',
      name: 'Propagation axis (k)',
      hint: 'along E × B',
      meshes: ['PropagationAxis'],
      anchor: [1.65, -0.24, 0.05],
      facts: [
        {label: 'Wave speed c', value: '2.998 × 10⁸ m/s'},
        {label: 'Direction', value: 'along E × B'},
        {label: 'Wave type', value: 'transverse'},
      ],
      notes:
        'The wave vector k points along the direction of energy transport, given by the right-hand rule E × B. Both fields vibrate perpendicular to k, making electromagnetic radiation a transverse wave.',
    },
    {
      id: 'wavelength',
      name: 'Wavelength (λ)',
      hint: 'c = λf',
      meshes: ['WavelengthBar', 'WavelengthEnd', 'WavelengthTick'],
      anchor: [-0.6, 1.28, 0.05],
      facts: [
        {label: 'Relation', value: 'c = λf'},
        {label: 'Visible light', value: '380–750 nm'},
        {label: 'Photon energy', value: 'E = hc / λ'},
      ],
      notes:
        'Wavelength λ is the spatial distance between two consecutive crests (or any two identical phase points). Since wave speed c is constant in vacuum, shorter wavelengths correspond to higher frequencies and higher photon energy.',
    },
  ],
  layers: [
    {label: 'Electric field E', meshes: ['ElectricWave', 'ElectricVector']},
    {label: 'Magnetic field B', meshes: ['MagneticWave', 'MagneticVector']},
    {label: 'Wavelength marker', meshes: ['WavelengthBar', 'WavelengthEnd', 'WavelengthTick']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the field that oscillates in the horizontal plane here.',
      answer: 'magnetic-field',
      explain:
        'The blue magnetic field B oscillates horizontally in the xz-plane, perpendicular to the vertical electric field E.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the distance spanning one complete spatial cycle of the wave.',
      answer: 'wavelength',
      explain:
        'The green bar marks one wavelength λ from crest to adjacent crest, related to frequency by c = λf.',
    },
    {
      kind: 'choice',
      prompt: 'What is the angle between E, B, and the propagation direction k in vacuum?',
      options: ['0° (all parallel)', '45°', '90° (mutually perpendicular)', '180°'],
      answer: 2,
      explain:
        'Electromagnetic waves are transverse: E, B, and k are all mutually perpendicular (90°), with k along E × B.',
    },
    {
      kind: 'choice',
      prompt: 'How are the peak amplitudes E₀ and B₀ related in vacuum?',
      options: ['E₀ = B₀', 'E₀ = c B₀', 'B₀ = c E₀', 'E₀ = B₀ / c²'],
      answer: 1,
      explain:
        'Maxwell’s equations require E₀ = c B₀ in vacuum, where c ≈ 3.00 × 10⁸ m/s is the speed of light.',
    },
    {
      kind: 'type',
      prompt: 'Why do the electric and magnetic fields reach their peaks at the same points in space?',
      answer:
        'In a traveling plane wave in vacuum, Faraday’s law and the Ampère–Maxwell law couple the spatial gradient of E to the time derivative of B so both fields stay strictly in phase.',
      explain:
        'In free space with no conduction current, Maxwell’s curl equations force E and B to oscillate in phase so each regenerates the other as the wave travels at speed c.',
    },
  ],
};
