import type {Figure} from '../../types';

// Units: schematic spatial scale (string length L = 3.6 units between fixed mounts at x = ±1.8).
// Allowed wavelengths on a string fixed at both ends: λ_n = 2L / n, frequencies f_n = n·v / (2L) for n = 1, 2, 3.
const script = String.raw`
const L = 3.6, AMP = 0.42;

// Rigid end-post mounts slightly outside x = ±1.8 with clamping jaws reaching the string endpoints.
for (const side of [-1, 1]) {
  const tag = side < 0 ? 'left' : 'right';
  cylinder('FixedMount_post_' + tag, [side * 1.9, -1.55, 0], [side * 1.9, 1.55, 0], 0.055, 0x3d4643);
  for (const y0 of [1.1, 0, -1.1]) {
    cylinder('FixedMount_jaw_' + tag + y0, [side * 1.9, y0, 0], [side * 1.8, y0, 0], 0.032, 0x5f6a66);
  }
}

const modes = [
  [1, 1.1, 'FundamentalMode', 0x3b6fd9],
  [2, 0.0, 'SecondHarmonic', 0x4fae5c],
  [3, -1.1, 'ThirdHarmonic', 0xd9534f],
];

for (const [n, y0, key, col] of modes) {
  const posPts = [], negPts = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const x = -1.8 + L * u;
    const dy = AMP * Math.sin(n * Math.PI * u);
    posPts.push([x, y0 + dy, 0]);
    negPts.push([x, y0 - dy, 0]);
  }
  tube(key + '_pos', posPts, 0.036, col);
  tube(key + '_neg', negPts, 0.026, col, { transparent: true, opacity: 0.35, depthWrite: false });

  // Zero-displacement nodes at x = -1.8 + k * L / n.
  for (let k = 0; k <= n; k++) {
    sphere('NodeMarker_n' + n + '_' + k, [-1.8 + (k * L) / n, y0, 0], 0.068, 0x101614);
  }
  // Peak-displacement antinode markers at half-loop centers.
  for (let k = 0; k < n; k++) {
    const ax = -1.8 + ((k + 0.5) * L) / n;
    cylinder('AntinodeMarker_bar_n' + n + '_' + k, [ax, y0 - AMP, 0], [ax, y0 + AMP, 0], 0.015, 0xf0ad4e);
    sphere('AntinodeMarker_top_n' + n + '_' + k, [ax, y0 + AMP, 0], 0.056, 0xf0ad4e);
    sphere('AntinodeMarker_bot_n' + n + '_' + k, [ax, y0 - AMP, 0], 0.056, 0xf0ad4e);
  }
}
`;

export const standingWaves: Figure = {
  id: 'standing-waves',
  number: 25,
  title: 'Standing wave harmonics',
  subject: 'Physics',
  caption: 'Fixed string · modes n = 1, 2, 3',
  verified: true,
  script,
  cameraOrbit: '18deg 14deg auto',
  parts: [
    {
      id: 'fixed-mounts',
      name: 'Fixed endpoint mounts',
      hint: 'zero at ends',
      meshes: ['FixedMount'],
      anchor: [-1.9, 1.48, 0.08],
      facts: [
        {label: 'Boundary condition', value: 'y(0) = y(L) = 0'},
        {label: 'Allowed modes', value: 'L = n (λ_n / 2)'},
      ],
      notes:
        'Clamping both ends forces the string displacement to remain zero at x = 0 and x = L. Only waves whose half-wavelengths fit an integer number of times into length L can interfere constructively to form standing harmonics.',
    },
    {
      id: 'fundamental',
      name: 'Fundamental mode (n = 1)',
      hint: 'λ₁ = 2L · f₁',
      meshes: ['FundamentalMode'],
      anchor: [-0.85, 1.48, 0.06],
      facts: [
        {label: 'Wavelength λ₁', value: '2L'},
        {label: 'Frequency f₁', value: 'v / (2L)'},
        {label: 'Interior nodes', value: '0'},
      ],
      notes:
        'The fundamental (first harmonic, n = 1) has one single half-wave loop spanning the entire string. Its wavelength is twice the string length (λ₁ = 2L), producing the lowest resonant pitch f₁ = v/(2L).',
    },
    {
      id: 'second-harmonic',
      name: 'Second harmonic (n = 2)',
      hint: 'λ₂ = L · 2f₁',
      meshes: ['SecondHarmonic'],
      anchor: [-1.05, 0.42, 0.06],
      facts: [
        {label: 'Wavelength λ₂', value: 'L'},
        {label: 'Frequency f₂', value: '2 f₁ (octave)'},
        {label: 'Interior nodes', value: '1 (at L/2)'},
      ],
      notes:
        'The second harmonic fits one full wavelength across the string (λ₂ = L), oscillating at twice the fundamental frequency (one octave higher). One stationary interior node sits at the midpoint while the two halves swing in opposite phase.',
    },
    {
      id: 'third-harmonic',
      name: 'Third harmonic (n = 3)',
      hint: 'λ₃ = 2L/3',
      meshes: ['ThirdHarmonic'],
      anchor: [-1.15, -0.72, 0.06],
      facts: [
        {label: 'Wavelength λ₃', value: '2L / 3'},
        {label: 'Frequency f₃', value: '3 f₁'},
        {label: 'Interior nodes', value: '2 (at L/3, 2L/3)'},
      ],
      notes:
        'The third harmonic fits three half-wavelengths across the string (λ₃ = 2L/3) at three times the fundamental frequency. Neighboring loops oscillate 180° out of phase, separated by two interior nodes.',
    },
    {
      id: 'nodes',
      name: 'Nodes',
      hint: 'zero amplitude',
      meshes: ['NodeMarker'],
      anchor: [0.0, 0.14, 0.08],
      facts: [
        {label: 'Displacement', value: 'always 0'},
        {label: 'Total nodes (mode n)', value: 'n + 1'},
        {label: 'Node spacing', value: 'λ_n / 2'},
      ],
      notes:
        'Nodes are fixed points where two identical counter-propagating waves undergo permanent destructive interference. Adjacent nodes are always separated by half a wavelength (λ/2), and no energy flows past a node.',
    },
    {
      id: 'antinodes',
      name: 'Antinodes',
      hint: 'max amplitude',
      meshes: ['AntinodeMarker'],
      anchor: [0.0, 1.58, 0.08],
      facts: [
        {label: 'Amplitude', value: '2 A_traveling'},
        {label: 'Total antinodes (mode n)', value: 'n'},
      ],
      notes:
        'Antinodes sit midway between consecutive nodes, where counter-propagating waves interfere constructively to swing between maximum positive and negative displacement. Each harmonic mode n has exactly n antinodes.',
    },
  ],
  layers: [
    {label: 'Fundamental (n = 1)', meshes: ['FundamentalMode']},
    {label: 'Second harmonic (n = 2)', meshes: ['SecondHarmonic']},
    {label: 'Third harmonic (n = 3)', meshes: ['ThirdHarmonic']},
    {label: 'Nodes & antinodes', meshes: ['NodeMarker', 'AntinodeMarker']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the stationary points where destructive interference keeps displacement permanently zero.',
      answer: 'nodes',
      explain:
        'The dark node spheres mark zero-displacement points spaced by λ/2, including both clamped endpoints and n − 1 interior nodes.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the mode whose wavelength equals the full length of the string (λ = L).',
      answer: 'second-harmonic',
      explain:
        'The green second harmonic (n = 2) completes one full sine cycle across length L, so λ₂ = L and f₂ = 2f₁.',
    },
    {
      kind: 'choice',
      prompt: 'If a string’s fundamental frequency is 110 Hz, what is the frequency of its third harmonic (n = 3)?',
      options: ['36.7 Hz', '220 Hz', '330 Hz', '990 Hz'],
      answer: 2,
      explain:
        'Standing wave frequencies on a uniform fixed string are integer multiples of the fundamental: f₃ = 3f₁ = 3 × 110 Hz = 330 Hz.',
    },
    {
      kind: 'choice',
      prompt: 'What is the distance between two neighboring nodes in any standing wave?',
      options: ['λ / 4', 'λ / 2', 'λ', '2λ'],
      answer: 1,
      explain:
        'A sine wave crosses zero every half-wavelength, so consecutive nodes are always separated by λ/2.',
    },
    {
      kind: 'type',
      prompt: 'How do two traveling waves combine to produce a standing wave on a fixed string?',
      answer:
        'Incident waves reflect at the fixed ends and superpose with incoming waves of the same frequency and amplitude traveling in the opposite direction, creating fixed nodes and antinodes.',
      explain:
        'Reflection at the clamped boundaries produces an identical wave traveling backward; their superposition yields stationary spatial nodes (destructive interference) and antinodes (constructive interference).',
    },
  ],
};
