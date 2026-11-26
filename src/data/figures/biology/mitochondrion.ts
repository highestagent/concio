import type {Figure} from '../../types';

// Units: micrometers (1 scene unit ≈ 0.5 µm; mitochondrion ~2.2 µm long × 0.9 µm wide).
// Cutaway outer membrane opens toward +Z to expose cristae, matrix, mtDNA, and ATP synthase.
const script = String.raw`
// Cutaway outer mitochondrial membrane (stretched ellipsoid bowl open toward +Z)
const outer = addMesh(
  'OuterMembrane',
  new THREE.SphereGeometry(1.0, 48, 32, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI),
  translucent(0xc95b48, 0.65),
  [0, 0, 0]
);
outer.scale.set(2.15, 0.96, 0.96);

// Mitochondrial matrix floor (warm amber bed inside the inner compartment)
const matrix = addMesh(
  'Matrix',
  new THREE.SphereGeometry(0.86, 40, 24, Math.PI * 0.9, Math.PI * 1.2, Math.PI * 0.48, Math.PI * 0.52),
  translucent(0xf0d295, 0.55),
  [0, -0.02, -0.04]
);
matrix.scale.set(2.15, 0.88, 0.88);

// Folded inner membrane cristae: serpentine invaginations along the organelle
const cristaPts = [];
const folds = 9;
for (let i = 0; i <= folds * 4; i++) {
  const t = i / (folds * 4);
  const x = -1.68 + t * 3.36;
  const env = Math.sqrt(Math.max(0.05, 1 - (x / 1.92) * (x / 1.92)));
  const z = 0.24 * Math.sin(t * folds * Math.PI * 2) * env;
  const y = 0.08 * Math.cos(t * folds * Math.PI) * env;
  cristaPts.push([x, y, z]);
}
tube('Cristae', cristaPts, 0.068, 0xe89b4c);
// Upper cristae fold baffles along the dorsal wall
for (let k = -3; k <= 3; k++) {
  const x = k * 0.46;
  const h = 0.42 * Math.sqrt(Math.max(0.1, 1 - (x / 1.9) * (x / 1.9)));
  lobe('Cristae_baffle_' + (k + 4), [x, 0.34, -0.26], [0, 1, 0.2], h, 0.14, 0xe89b4c);
}

// Circular mitochondrial DNA (mtDNA) plasmids inside the matrix
ring('MitoDNA_1', [-0.88, -0.10, 0.24], 0.21, [0.2, 0.85, 0.5], 0.028, 0x3b6fd9);
ring('MitoDNA_2', [0.84, -0.08, 0.24], 0.19, [-0.15, 0.88, 0.45], 0.028, 0x3b6fd9);

// ATP synthase complexes (F0 stalk + F1 catalytic knob) projecting from cristae into matrix
const atpSpots = [
  [-1.22, 0.06, 0.24],
  [-0.44, 0.08, 0.30],
  [0.02, -0.02, 0.26],
  [0.44, 0.08, 0.30],
  [1.22, 0.06, 0.24],
];
atpSpots.forEach((p, i) => {
  cylinder('ATPSynthase_stalk_' + (i + 1), p, [p[0], p[1] + 0.16, p[2] + 0.12], 0.024, 0x6f7b76);
  sphere('ATPSynthase_head_' + (i + 1), [p[0], p[1] + 0.20, p[2] + 0.15], 0.078, 0x4fae5c);
});
`;

export const mitochondrion: Figure = {
  id: 'mitochondrion',
  number: 12,
  title: 'Mitochondrion',
  subject: 'Biology',
  caption: 'Cristae · matrix · ATP synthase',
  verified: true,
  cameraOrbit: '18deg 20deg auto',
  script,
  parts: [
    {
      id: 'outer-membrane',
      name: 'Outer membrane',
      hint: 'porin channels',
      meshes: ['OuterMembrane'],
      anchor: [-1.72, 0.58, 0.18],
      facts: [
        {label: 'Permeability', value: 'freely permeable < 5 kDa'},
        {label: 'Channels', value: 'VDAC (porins)'},
      ],
      notes:
        'The smooth outer mitochondrial membrane encloses the entire organelle and separates it from the cytosol. It is rich in large voltage-dependent anion channels (porins), making it permeable to ions, pyruvate, and small molecules up to ~5 kDa.',
    },
    {
      id: 'cristae',
      name: 'Inner membrane cristae',
      hint: 'electron chain',
      meshes: ['Cristae'],
      anchor: [-0.44, 0.48, -0.18],
      facts: [
        {label: 'Permeability', value: 'impermeable to H⁺'},
        {label: 'Folded area', value: '≈ 5× outer membrane'},
      ],
      notes:
        'The inner membrane folds deeply inward into cristae, dramatically expanding surface area for the electron transport chain. Unlike the outer membrane, it is tightly sealed to protons (H⁺), allowing an electrochemical gradient to build across it.',
    },
    {
      id: 'matrix',
      name: 'Mitochondrial matrix',
      hint: 'Krebs cycle',
      meshes: ['Matrix'],
      anchor: [0.0, -0.45, 0.35],
      facts: [
        {label: 'Pathways', value: 'Krebs cycle & β-oxidation'},
        {label: 'pH', value: '≈ 7.8–8.0 (alkaline)'},
      ],
      notes:
        'The gel-like mitochondrial matrix fills the innermost compartment surrounded by the inner membrane. It houses pyruvate dehydrogenase, citric acid cycle enzymes, fatty-acid β-oxidation enzymes, and 70S-like mitochondrial ribosomes.',
    },
    {
      id: 'mtdna',
      name: 'Mitochondrial DNA',
      hint: 'circular DNA',
      meshes: ['MitoDNA'],
      anchor: [-0.88, -0.18, 0.44],
      facts: [
        {label: 'Human size', value: '16,569 bp (37 genes)'},
        {label: 'Inheritance', value: 'maternal'},
      ],
      notes:
        'Mitochondria carry multiple copies of a small, circular, intron-free DNA genome (mtDNA) anchored in the matrix. Human mtDNA encodes 13 core oxidative phosphorylation subunits plus the tRNAs and rRNAs needed to translate them—a hallmark of endosymbiotic ancestry.',
    },
    {
      id: 'atp-synthase',
      name: 'ATP synthase',
      hint: 'makes ATP',
      meshes: ['ATPSynthase'],
      anchor: [0.44, 0.30, 0.46],
      facts: [
        {label: 'Subunits', value: 'F₀ rotor + F₁ catalytic'},
        {label: 'Yield', value: '≈ 1 ATP per 3–4 H⁺'},
      ],
      notes:
        'Embedded across the cristae membrane, ATP synthase couples proton flow back into the matrix to rotary catalysis. Protons spinning the membrane-bound F₀ ring drive conformational changes in the F₁ knob that phosphorylate ADP + Pᵢ into ATP.',
    },
  ],
  layers: [
    {label: 'Outer membrane', meshes: ['OuterMembrane']},
    {label: 'Inner folds & ATP synthase', meshes: ['Cristae', 'ATPSynthase']},
    {label: 'Matrix & mtDNA', meshes: ['Matrix', 'MitoDNA']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the folded inner membrane where the electron transport chain pumps protons.',
      answer: 'cristae',
      explain: 'Cristae multiply the inner membrane area and house complexes I–IV of the electron transport chain.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the rotary enzyme complex that uses the proton gradient to synthesize ATP.',
      answer: 'atp-synthase',
      explain: 'ATP synthase spans the inner membrane; protons flowing through F₀ spin F₁ in the matrix to generate ATP.',
    },
    {
      kind: 'choice',
      prompt: 'Where do the citric acid cycle (Krebs cycle) reactions take place?',
      options: ['Intermembrane space', 'Mitochondrial matrix', 'Outer membrane porins', 'Cytosol'],
      answer: 1,
      explain: 'Except for succinate dehydrogenase on the inner membrane, the citric acid cycle enzymes reside in the mitochondrial matrix.',
    },
    {
      kind: 'choice',
      prompt: 'Which feature of mitochondria provides strong evidence for the endosymbiotic theory?',
      options: [
        'Smooth outer membrane without lipids',
        'Circular DNA and 70S-like ribosomes inside the matrix',
        'Presence of cellulose cell walls',
        'Direct fusion with the Golgi apparatus',
      ],
      answer: 1,
      explain: 'Circular genomes, bacterial-type 70S-like ribosomes, and division by binary fission reflect an ancient α-proteobacterial ancestor.',
    },
    {
      kind: 'type',
      prompt: 'Why must the inner mitochondrial membrane remain impermeable to H⁺ ions for ATP synthesis to continue?',
      answer: 'If protons leaked freely across the inner membrane, the electrochemical H⁺ gradient would dissipate as heat instead of driving ATP synthase.',
      explain: 'Chemiosmosis depends on keeping the proton-motive force trapped between the intermembrane space and matrix so protons flow only through ATP synthase.',
    },
  ],
};
