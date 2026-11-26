import type {Figure} from '../../types';

// Units: schematic radial scale (true Bohr radii scale as r_n = n² a₀ with a₀ = 0.0529 nm,
// compressed to 0.55, 1.15, 1.95 units so n = 1, 2, 3 orbits read cleanly together).
// Energy levels: E_n = -13.6 eV / n². Balmer H-alpha (n=3 -> n=2): ΔE = 1.89 eV, λ = 656.3 nm (red).
const script = String.raw`
sphere('ProtonNucleus', [0, 0, 0], 0.16, 0xd9534f);

ring('OrbitN1', [0, 0, 0], 0.55, [0, 1, 0], 0.02, 0x5f6a66);
ring('OrbitN2', [0, 0, 0], 1.15, [0, 1, 0], 0.022, 0x3b6fd9);
ring('OrbitN3', [0, 0, 0], 1.95, [0, 1, 0], 0.022, 0x4fae5c);

// Electron resting on n = 2 orbit (front-left, clear of transition arrow).
const eAng = (145 * Math.PI) / 180;
sphere('Electron', [1.15 * Math.cos(eAng), 0, 1.15 * Math.sin(eAng)], 0.105, 0x3b6fd9);

// Balmer H-alpha transition (n=3 -> n=2) on front-right at 20° and emitted 656.3 nm red photon wave.
const tAng = (20 * Math.PI) / 180;
const p3 = [1.95 * Math.cos(tAng), 0, 1.95 * Math.sin(tAng)];
const p2 = [1.15 * Math.cos(tAng), 0, 1.15 * Math.sin(tAng)];
arrow('BalmerTransition_arrow', p3, p2, 0xf0ad4e, 0.03);

const mid = [(p3[0] + p2[0]) / 2, 0.06, (p3[2] + p2[2]) / 2];
const out = [0.85, 0.5, 0.3];
const len = Math.hypot(out[0], out[1], out[2]);
const dir = [out[0] / len, out[1] / len, out[2] / len];
// Transverse normal perpendicular to dir in XY.
const perp = [-dir[1], dir[0], 0];
const pLen = Math.hypot(perp[0], perp[1], perp[2]);
const nrm = [perp[0] / pLen, perp[1] / pLen, 0];

const wavePts = [];
for (let i = 0; i <= 36; i++) {
  const s = (i / 36) * 1.45;
  const amp = 0.09 * Math.sin((i / 36) * 5 * Math.PI);
  wavePts.push([
    mid[0] + dir[0] * s + nrm[0] * amp,
    mid[1] + dir[1] * s + nrm[1] * amp,
    mid[2] + dir[2] * s,
  ]);
}
tube('BalmerTransition_wave', wavePts, 0.024, 0xd9534f);
arrow('BalmerTransition_tip', wavePts[34], [mid[0] + dir[0] * 1.68, mid[1] + dir[1] * 1.68, mid[2] + dir[2] * 1.68], 0xd9534f, 0.024);
`;

export const bohrHydrogen: Figure = {
  id: 'bohr-hydrogen',
  number: 26,
  title: 'Bohr hydrogen atom',
  subject: 'Physics',
  caption: 'Quantized orbits · Balmer transition',
  verified: true,
  script,
  cameraOrbit: '20deg 28deg auto',
  parts: [
    {
      id: 'proton-nucleus',
      name: 'Proton nucleus',
      hint: 'charge +e',
      meshes: ['ProtonNucleus'],
      anchor: [0.0, 0.18, 0.14],
      facts: [
        {label: 'Charge', value: '+1.602 × 10⁻¹⁹ C'},
        {label: 'Mass ratio', value: '≈ 1836 × m_e'},
      ],
      notes:
        'A single proton forms the positively charged nucleus at the center of hydrogen, supplying the Coulomb attraction F = ke²/r² that binds the electron. Because the proton is ~1836 times heavier than the electron, it sits nearly stationary.',
    },
    {
      id: 'orbit-n1',
      name: 'Ground state orbit (n = 1)',
      hint: 'E₁ = −13.6 eV',
      meshes: ['OrbitN1'],
      anchor: [0.0, 0.06, -0.55],
      facts: [
        {label: 'Bohr radius a₀', value: '0.0529 nm'},
        {label: 'Energy E₁', value: '−13.6 eV'},
        {label: 'Angular momentum', value: '1 ℏ'},
      ],
      notes:
        'The innermost n = 1 orbit is hydrogen’s lowest-energy ground state at −13.6 eV, with true radius a₀ = 0.0529 nm. In Bohr’s model, an electron in a stationary orbit has quantized angular momentum L = nℏ and does not radiate energy.',
    },
    {
      id: 'orbit-n2',
      name: 'First excited orbit (n = 2)',
      hint: 'E₂ = −3.40 eV',
      meshes: ['OrbitN2'],
      anchor: [0.0, 0.06, 1.15],
      facts: [
        {label: 'True radius r₂', value: '4 a₀ = 0.212 nm'},
        {label: 'Energy E₂', value: '−3.40 eV'},
        {label: 'Series landing on n=2', value: 'Balmer (visible)'},
      ],
      notes:
        'The n = 2 shell lies at energy E₂ = −13.6 / 2² = −3.40 eV and true radius 4a₀. Transitions from higher shells down to n = 2 emit photons in the visible Balmer series of hydrogen’s line spectrum.',
    },
    {
      id: 'orbit-n3',
      name: 'Second excited orbit (n = 3)',
      hint: 'E₃ = −1.51 eV',
      meshes: ['OrbitN3'],
      anchor: [-1.42, 0.06, -1.35],
      facts: [
        {label: 'True radius r₃', value: '9 a₀ = 0.476 nm'},
        {label: 'Energy E₃', value: '−1.51 eV'},
      ],
      notes:
        'The n = 3 shell lies at energy E₃ = −13.6 / 3² = −1.51 eV and true radius 9a₀ (orbit radii are compressed in this figure for legibility). Energy levels crowd closer together as quantum number n increases.',
    },
    {
      id: 'electron',
      name: 'Electron (e⁻)',
      hint: 'on n = 2',
      meshes: ['Electron'],
      anchor: [-0.96, 0.14, 0.68],
      facts: [
        {label: 'Charge', value: '−1.602 × 10⁻¹⁹ C'},
        {label: 'Quantized L', value: 'L = n ℏ'},
      ],
      notes:
        'The bound electron occupies only discrete allowed orbits where its de Broglie wavelength closes into a standing wave (2πr = nλ). Here it sits in the n = 2 state after dropping from n = 3.',
    },
    {
      id: 'balmer-transition',
      name: 'Balmer transition & red photon',
      hint: '656.3 nm · H-α',
      meshes: ['BalmerTransition'],
      anchor: [2.25, 0.58, 0.72],
      facts: [
        {label: 'Transition', value: 'n = 3 → n = 2'},
        {label: 'Photon energy ΔE', value: '1.89 eV'},
        {label: 'Wavelength λ', value: '656.3 nm (red)'},
      ],
      notes:
        'When an electron jumps downward from n = 3 (−1.51 eV) to n = 2 (−3.40 eV), the lost energy ΔE = 1.89 eV is carried away by a single photon. By ΔE = hc/λ, this corresponds to the bright red H-alpha line at 656.3 nm.',
    },
  ],
  layers: [
    {label: 'Ground state (n = 1)', meshes: ['OrbitN1']},
    {label: 'Excited orbits (n = 2, 3)', meshes: ['OrbitN2', 'OrbitN3']},
    {label: 'Balmer transition & photon', meshes: ['BalmerTransition']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the transition and wavy packet showing discrete energy released as light.',
      answer: 'balmer-transition',
      explain:
        'Dropping from n = 3 to n = 2 emits a photon of energy ΔE = 1.89 eV, producing the 656.3 nm red Balmer H-alpha line.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the lowest-energy orbit from which no further downward emission is possible.',
      answer: 'orbit-n1',
      explain:
        'The n = 1 ground state (E₁ = −13.6 eV) is the lowest quantized energy level of the hydrogen atom.',
    },
    {
      kind: 'choice',
      prompt: 'How much energy is needed to ionize a hydrogen atom completely from its ground state (n = 1 to n = ∞)?',
      options: ['1.89 eV', '3.40 eV', '10.2 eV', '13.6 eV'],
      answer: 3,
      explain:
        'Since E₁ = −13.6 eV and E_∞ = 0 eV, removing the ground-state electron completely requires 13.6 eV.',
    },
    {
      kind: 'choice',
      prompt: 'In the Bohr model, how does the true radius r_n of an orbit scale with principal quantum number n?',
      options: ['r_n ∝ n', 'r_n ∝ n²', 'r_n ∝ 1/n', 'r_n ∝ 1/n²'],
      answer: 1,
      explain:
        'Quantizing angular momentum L = nℏ yields r_n = n² a₀, so n = 2 is 4 times wider than n = 1 and n = 3 is 9 times wider.',
    },
    {
      kind: 'type',
      prompt: 'Why does excited hydrogen gas emit sharp colored spectral lines instead of a continuous rainbow?',
      answer:
        'Because electron energy levels E_n are quantized, electrons can only jump between discrete levels, emitting photons with fixed energies ΔE = E_i − E_f and fixed wavelengths.',
      explain:
        'Only specific energy differences ΔE between allowed orbits exist, so emitted photons have only discrete wavelengths λ = hc / ΔE.',
    },
  ],
};
