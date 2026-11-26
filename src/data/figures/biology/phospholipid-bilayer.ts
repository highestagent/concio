import type {Figure} from '../../types';

// Units: nanometers (1 scene unit ≈ 1 nm; fluid bilayer thickness ~4.5 nm).
// Hydrophilic heads sit at y = ±1.0; hydrophobic fatty-acid tails fill the core.
const script = String.raw`
const xs = [-1.62, -1.08, -0.54, 0, 0.54, 1.08, 1.62];
const zs = [-0.81, -0.27, 0.27, 0.81];
let idx = 0;

for (const x of xs) {
  for (const z of zs) {
    // Leave central pore region clear for the transmembrane channel protein
    if (Math.hypot(x, z) < 0.62) continue;
    idx++;
    // Upper leaflet phospholipid (head + two hydrophobic tails pointing down)
    sphere('Head_top_' + idx, [x, 1.02, z], 0.17, 0xe87a3a);
    bond('Tail_topA_' + idx, [x - 0.06, 0.86, z], [x - 0.08, 0.14, z + 0.03], 0.042, 0xd9c56b);
    bond('Tail_topB_' + idx, [x + 0.06, 0.86, z], [x + 0.09, 0.16, z - 0.04], 0.042, 0xd9c56b);

    // Lower leaflet phospholipid (head + two hydrophobic tails pointing up)
    sphere('Head_bot_' + idx, [x, -1.02, z], 0.17, 0xe87a3a);
    bond('Tail_botA_' + idx, [x - 0.06, -0.86, z], [x - 0.08, -0.14, z - 0.03], 0.042, 0xd9c56b);
    bond('Tail_botB_' + idx, [x + 0.06, -0.86, z], [x + 0.09, -0.16, z + 0.04], 0.042, 0xd9c56b);
  }
}

// Transmembrane channel protein: 6 alpha-helical subunits forming a central aqueous pore
for (let k = 0; k < 6; k++) {
  const a = (k * Math.PI) / 3;
  const cx = 0.36 * Math.cos(a), cz = 0.36 * Math.sin(a);
  cylinder('Channel_helix_' + (k + 1), [cx, -1.28, cz], [cx, 1.28, cz], 0.15, 0x3b6fd9);
}
ring('Channel_pore_top', [0, 1.28, 0], 0.36, [0, 1, 0], 0.07, 0x2c57b5);
ring('Channel_pore_bot', [0, -1.28, 0], 0.36, [0, 1, 0], 0.07, 0x2c57b5);

// Cholesterol molecules (rigid 4-ring sterols) wedged in the hydrophobic tail core
const cholSpots = [
  [-1.35, 0.48, 0.54],
  [1.35, -0.48, 0.54],
  [-0.81, -0.48, -0.54],
  [0.81, 0.48, -0.54],
];
cholSpots.forEach((p, i) => {
  box('Cholesterol_' + (i + 1), p, [0.14, 0.62, 0.24], 0x4fae5c);
});
`;

export const phospholipidBilayer: Figure = {
  id: 'phospholipid-bilayer',
  number: 11,
  title: 'Phospholipid bilayer',
  subject: 'Biology',
  caption: 'Fluid mosaic · amphipathic membrane',
  verified: true,
  cameraOrbit: '24deg 18deg auto',
  script,
  parts: [
    {
      id: 'phosphate-heads',
      name: 'Hydrophilic phosphate heads',
      hint: 'polar outside',
      meshes: ['Head'],
      anchor: [-1.62, 1.18, 0.81],
      facts: [
        {label: 'Chemistry', value: 'phosphate + glycerol'},
        {label: 'Water affinity', value: 'hydrophilic (polar)'},
      ],
      notes:
        'Each phospholipid has a negatively charged phosphate head linked to glycerol. Because it is polar, the head forms hydrogen bonds with water and faces outward toward both the extracellular fluid and the cytosol.',
    },
    {
      id: 'fatty-acid-tails',
      name: 'Hydrophobic fatty-acid tails',
      hint: 'nonpolar core',
      meshes: ['Tail'],
      anchor: [-1.62, 0.42, 0.81],
      facts: [
        {label: 'Chains', value: '2 per lipid (14–20 C)'},
        {label: 'Barrier to', value: 'ions & polar solutes'},
      ],
      notes:
        'Two nonpolar hydrocarbon tails project inward from each head, shielded from water in the bilayer core. Unsaturated cis double bonds introduce kinks that prevent tight packing and keep the membrane fluid.',
    },
    {
      id: 'channel-protein',
      name: 'Transmembrane channel protein',
      hint: 'ion pore',
      meshes: ['Channel'],
      anchor: [0.0, 1.38, 0.36],
      facts: [
        {label: 'Orientation', value: 'integral (spans bilayer)'},
        {label: 'Transport', value: 'passive down gradient'},
      ],
      notes:
        'Integral channel proteins span the entire hydrophobic core with nonpolar exterior amino acids and a hydrophilic inner pore. They let specific ions or water molecules cross rapidly by facilitated diffusion without touching the lipid tails.',
    },
    {
      id: 'cholesterol',
      name: 'Cholesterol',
      hint: 'fluid buffer',
      meshes: ['Cholesterol'],
      anchor: [-1.35, 0.48, 0.68],
      facts: [
        {label: 'Structure', value: '4 fused sterol rings'},
        {label: 'Share', value: '≈ 20–30% of animal lipids'},
      ],
      notes:
        'Cholesterol is a rigid, planar sterol wedged between phospholipid tails, with its tiny −OH group near the heads. At high temperatures it restrains excessive tail motion; at low temperatures it disrupts crystal packing so the membrane stays fluid.',
    },
  ],
  layers: [
    {label: 'Lipid bilayer', meshes: ['Head', 'Tail']},
    {label: 'Channel protein', meshes: ['Channel']},
    {label: 'Cholesterol', meshes: ['Cholesterol']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the integral protein complex that lets polar ions cross the membrane without touching the hydrophobic core.',
      answer: 'channel-protein',
      explain: 'Transmembrane channel proteins form a hydrophilic aqueous pore through the nonpolar tail interior.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the rigid four-ring lipid that buffers membrane fluidity across temperature changes.',
      answer: 'cholesterol',
      explain: 'Cholesterol wedges between fatty-acid tails to prevent over-fluidity when warm and freezing when cold.',
    },
    {
      kind: 'choice',
      prompt: 'Why do phospholipids spontaneously assemble into a bilayer in water?',
      options: [
        'Covalent bonds lock adjacent heads together',
        'Hydrophobic tails cluster away from water while polar heads face water',
        'Cholesterol pulls two leaflets into place',
        'Transmembrane proteins anchor every lipid',
      ],
      answer: 1,
      explain: 'Phospholipids are amphipathic: the hydrophobic effect drives nonpolar tails inward while hydrophilic heads stay hydrated.',
    },
    {
      kind: 'choice',
      prompt: 'Which change increases the fluidity of a phospholipid bilayer at cool temperatures?',
      options: [
        'Longer saturated fatty-acid tails',
        'More cis double bonds in the fatty-acid tails',
        'Removing all integral proteins',
        'Decreasing temperature further',
      ],
      answer: 1,
      explain: 'Cis double bonds kink the hydrocarbon chains, keeping neighboring phospholipids from packing tightly into a rigid gel.',
    },
    {
      kind: 'type',
      prompt: 'Explain why ions like Na⁺ and Cl⁻ cannot diffuse directly across the lipid core even though they are tiny.',
      answer: 'Ions carry a full electric charge and are tightly surrounded by hydration shells, so entering the nonpolar hydrophobic fatty-acid tail core is energetically unfavorable.',
      explain: 'Stripping water from a charged ion to cross the hydrophobic interior requires far too much energy without a protein channel.',
    },
  ],
};
