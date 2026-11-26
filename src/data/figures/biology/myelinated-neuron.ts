import type {Figure} from '../../types';

// Units: micrometers (1 scene unit ≈ 20 µm; multipolar motor neuron spanned along X).
// Typical axon diameter 1–10 µm, internode myelin length ~200–1000 µm (compressed for clarity).
const script = String.raw`
// Soma (cutaway shell open toward +Z so the nucleus inside is unobstructed)
const somaCenter = [-1.65, 0, 0];
addMesh(
  'Soma',
  new THREE.SphereGeometry(0.56, 36, 24, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI),
  material(0x6c9ee3, { side: THREE.DoubleSide, roughness: 0.45 }),
  somaCenter
);
// Axon hillock tapering into the axon
lobe('Soma_hillock', [-1.05, 0, 0], [1, 0, 0], 0.44, 0.30, 0x6c9ee3);

// Nucleus inside the soma
sphere('Nucleus', [-1.67, 0.02, -0.04], 0.25, 0x4b3f7a);
sphere('Nucleus_nucleolus', [-1.64, 0.05, 0.14], 0.08, 0x2d2452);

// Branching dendrites radiating from the soma
const dendriteBranches = [
  [[-2.05, 0.32, 0.05], [-2.42, 0.65, 0.15], [-2.72, 0.92, 0.24]],
  [[-2.42, 0.65, 0.15], [-2.48, 0.98, -0.10]],
  [[-2.14, 0.05, -0.10], [-2.58, 0.12, -0.25], [-2.88, 0.18, -0.35]],
  [[-2.06, -0.30, 0.08], [-2.44, -0.62, 0.20], [-2.75, -0.88, 0.28]],
  [[-2.44, -0.62, 0.20], [-2.38, -0.95, -0.05]],
  [[-1.72, 0.48, -0.18], [-1.85, 0.92, -0.35], [-1.96, 1.18, -0.42]],
  [[-1.68, -0.48, -0.15], [-1.82, -0.92, -0.28]],
];
dendriteBranches.forEach((pts, i) => tube('Dendrite_' + (i + 1), pts, 0.048, 0x4f84cf));

// Central axon core extending from hillock to terminal arborization
cylinder('Axon', [-1.02, 0, 0], [1.88, 0, 0], 0.068, 0xe0b248);

// Four segmented myelin sheaths separated by exposed Nodes of Ranvier
const myelinCenters = [-0.56, 0.08, 0.72, 1.36];
myelinCenters.forEach((cx, i) => {
  lobe('Myelin_' + (i + 1), [cx, 0, 0], [1, 0, 0], 0.52, 0.34, 0xebe6d8);
});

// Nodes of Ranvier: bare ion-channel rings between myelin internodes
const nodeXs = [-0.24, 0.40, 1.04];
nodeXs.forEach((nx, i) => {
  ring('RanvierNode_' + (i + 1), [nx, 0, 0], 0.095, [1, 0, 0], 0.032, 0xd9534f);
});

// Axon terminals (telodendria) and synaptic boutons
const termTargets = [
  [2.52, 0.55, 0.22],
  [2.60, 0.15, -0.32],
  [2.56, -0.32, 0.28],
  [2.44, -0.62, -0.16],
];
termTargets.forEach((end, i) => {
  const mid = [2.16, end[1] * 0.45, end[2] * 0.45];
  tube('Terminal_' + (i + 1), [[1.86, 0, 0], mid, end], 0.042, 0xd97a3a);
  sphere('Terminal_bouton_' + (i + 1), end, 0.11, 0xd97a3a);
});
`;

export const myelinatedNeuron: Figure = {
  id: 'myelinated-neuron',
  number: 9,
  title: 'Myelinated neuron',
  subject: 'Biology',
  caption: 'Multipolar neuron · saltatory conduction',
  verified: true,
  cameraOrbit: '8deg 14deg auto',
  script,
  parts: [
    {
      id: 'dendrites',
      name: 'Dendrites',
      hint: 'receive input',
      meshes: ['Dendrite'],
      anchor: [-2.68, 0.84, 0.24],
      facts: [
        {label: 'Direction', value: 'toward soma'},
        {label: 'Signals', value: 'graded potentials'},
      ],
      notes:
        'Dendrites are branched extensions of the neuron covered in postsynaptic receptors. They collect excitatory and inhibitory chemical inputs from upstream neurons and funnel graded electrical currents into the soma.',
    },
    {
      id: 'soma',
      name: 'Cell body (soma)',
      hint: 'integrates',
      meshes: ['Soma'],
      anchor: [-1.52, -0.58, 0.35],
      facts: [
        {label: 'Diameter', value: '10–100 µm'},
        {label: 'Trigger zone', value: 'axon hillock'},
      ],
      notes:
        'The soma (cell body) houses the neuron’s metabolic machinery, rough ER (Nissl bodies), and mitochondria. Incoming graded potentials sum at the axon hillock; if depolarization crosses threshold (~−55 mV), an action potential fires.',
    },
    {
      id: 'nucleus',
      name: 'Nucleus',
      hint: 'gene control',
      meshes: ['Nucleus'],
      anchor: [-1.67, 0.15, 0.28],
      facts: [
        {label: 'Contents', value: 'chromatin & nucleolus'},
        {label: 'Role', value: 'mRNA synthesis'},
      ],
      notes:
        'The large pale nucleus sits centrally in the soma with a prominent nucleolus. It transcribes the mRNA needed to continually manufacture ion channels, cytoskeletal proteins, and neurotransmitter enzymes shipped down the axon.',
    },
    {
      id: 'axon',
      name: 'Axon',
      hint: 'conducts spike',
      meshes: ['Axon'],
      anchor: [1.72, 0.12, 0.12],
      facts: [
        {label: 'Conduction', value: 'up to 120 m/s'},
        {label: 'Direction', value: 'away from soma'},
      ],
      notes:
        'The axon is a single long cable that conducts all-or-none action potentials from the axon hillock to distant target cells. Its axoplasm contains microtubules that transport vesicles and organelles along its entire length.',
    },
    {
      id: 'myelin-sheath',
      name: 'Myelin sheath',
      hint: 'insulator',
      meshes: ['Myelin'],
      anchor: [0.08, 0.24, 0.18],
      facts: [
        {label: 'CNS glial cell', value: 'oligodendrocyte'},
        {label: 'PNS glial cell', value: 'Schwann cell'},
        {label: 'Composition', value: '≈ 80% lipid'},
      ],
      notes:
        'The myelin sheath consists of lipid-rich glial membranes wrapped tightly around the axon in segmented internodes. It electrically insulates the membrane, lowers capacitance, and prevents ion leakage so current spreads rapidly down the core.',
    },
    {
      id: 'nodes-of-ranvier',
      name: 'Nodes of Ranvier',
      hint: 'saltatory jump',
      meshes: ['RanvierNode'],
      anchor: [0.40, -0.20, 0.15],
      facts: [
        {label: 'Gap width', value: '≈ 1 µm'},
        {label: 'Channels', value: 'dense Na⁺ & K⁺'},
      ],
      notes:
        'Nodes of Ranvier are short unmyelinated gaps between adjacent myelin segments packed with voltage-gated Na⁺ channels. Action potentials regenerate only at these nodes and leap rapidly from node to node in a process called saltatory conduction.',
    },
    {
      id: 'axon-terminals',
      name: 'Axon terminals',
      hint: 'release signal',
      meshes: ['Terminal'],
      anchor: [2.52, 0.52, 0.25],
      facts: [
        {label: 'Trigger', value: 'Ca²⁺ influx'},
        {label: 'Output', value: 'neurotransmitter'},
      ],
      notes:
        'At its distal end, the axon branches into axon terminals ending in swollen synaptic boutons. When an action potential arrives, voltage-gated Ca²⁺ channels open and trigger synaptic vesicles to release neurotransmitter across the synapse.',
    },
  ],
  layers: [
    {label: 'Input & cell body', meshes: ['Dendrite', 'Soma', 'Nucleus']},
    {label: 'Myelin & nodes', meshes: ['Myelin', 'RanvierNode']},
    {label: 'Signal output', meshes: ['Axon', 'Terminal']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the lipid-rich insulating segments wrapped around the axon.',
      answer: 'myelin-sheath',
      explain: 'Myelin sheaths are wrapped glial membranes that electrically insulate internodes and speed impulse conduction.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the exposed gaps packed with voltage-gated Na⁺ channels where action potentials regenerate.',
      answer: 'nodes-of-ranvier',
      explain: 'At the Nodes of Ranvier, dense voltage-gated Na⁺ channels recharge the action potential so it jumps from node to node.',
    },
    {
      kind: 'choice',
      prompt: 'Which region integrates incoming graded potentials and triggers an action potential if threshold is reached?',
      options: ['Myelin internode', 'Axon hillock / soma', 'Dendritic tip', 'Synaptic bouton'],
      answer: 1,
      explain: 'Incoming excitatory and inhibitory potentials sum at the axon hillock where the soma tapers into the axon.',
    },
    {
      kind: 'choice',
      prompt: 'Which glial cells produce myelin in the peripheral nervous system (PNS)?',
      options: ['Astrocytes', 'Microglia', 'Schwann cells', 'Ependymal cells'],
      answer: 2,
      explain: 'Schwann cells myelinate individual axon segments in the PNS, whereas oligodendrocytes myelinate axons in the CNS.',
    },
    {
      kind: 'type',
      prompt: 'How does myelination increase action potential speed while saving metabolic energy?',
      answer: 'Myelin insulates the axon so current flows passively along internodes and action potentials only regenerate at Nodes of Ranvier, requiring far fewer ions to cross the membrane.',
      explain: 'Saltatory conduction skips the insulated internodes, boosting conduction velocity and reducing the ATP needed by Na⁺/K⁺ pumps.',
    },
  ],
};
