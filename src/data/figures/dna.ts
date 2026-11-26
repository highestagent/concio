import type {Figure} from '../types';

// Units: nanometers. B-DNA: radius ~1 nm, rise 0.34 nm per base pair, about
// 10.5 pairs per turn (drawn as 10 for one clean turn).
const script = String.raw`
const R = 1.0, RISE = 0.34, TWIST = 36 * Math.PI / 180, OFFSET = 150 * Math.PI / 180, N = 10;
const y = (s) => (s - (N - 1) / 2) * RISE;
const onStrand = (s, strand) => {
  const a = s * TWIST + (strand === 2 ? OFFSET : 0);
  return [R * Math.cos(a), y(s), R * Math.sin(a)];
};

for (const strand of [1, 2]) {
  const pts = [];
  for (let s = -0.6; s <= N - 0.4; s += 0.2) pts.push(onStrand(s, strand));
  tube('Backbone_' + strand, pts, 0.09, strand === 1 ? 0x5f6a66 : 0x7a8581);
}

const COLOR = { A: 0xd9534f, T: 0xf0ad4e, G: 0x3b6fd9, C: 0x4fae5c };
const NAME = { A: 'Adenine', T: 'Thymine', G: 'Guanine', C: 'Cytosine' };
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
const SEQ = 'ATGCGTACGA';
for (let i = 0; i < N; i++) {
  const a = onStrand(i, 1), b = onStrand(i, 2);
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const toward = (from, gap) => {
    const d = [mid[0] - from[0], mid[1] - from[1], mid[2] - from[2]];
    const len = Math.hypot(d[0], d[1], d[2]);
    return [mid[0] - d[0] / len * gap, mid[1] - d[1] / len * gap, mid[2] - d[2] / len * gap];
  };
  const left = SEQ[i], right = PAIR[left];
  bond(NAME[left] + '_' + (i + 1) + 'a', a, toward(a, 0.04), 0.08, COLOR[left]);
  bond(NAME[right] + '_' + (i + 1) + 'b', b, toward(b, 0.04), 0.08, COLOR[right]);
  sphere('Phosphate_' + (i + 1) + 'a', a, 0.13, CPK.P);
  sphere('Phosphate_' + (i + 1) + 'b', b, 0.13, CPK.P);
}
`;

export const dna: Figure = {
  id: 'dna',
  number: 5,
  title: 'DNA double helix',
  subject: 'Biology',
  caption: 'B-DNA · one turn · 10 base pairs',
  verified: true,
  script,
  questions: [
    {
      "kind": "tap",
      "prompt": "Tap the base that pairs with adenine.",
      "answer": "thymine",
      "explain": "Thymine. A always pairs with T, held by two hydrogen bonds."
    },
    {
      "kind": "choice",
      "prompt": "How many hydrogen bonds hold a G–C pair together?",
      "options": [
        "1",
        "2",
        "3",
        "4"
      ],
      "answer": 2,
      "explain": "Three, which is why G–C pairs hold together more strongly than A–T pairs (two)."
    },
    {
      "kind": "tap",
      "prompt": "Tap the part that carries a negative charge.",
      "answer": "phosphate",
      "explain": "The phosphate groups. Each carries a −1 charge, so the outside of DNA is negatively charged."
    },
    {
      "kind": "type",
      "prompt": "Why is knowing one strand enough to rebuild the other?",
      "answer": "Bases pair in a fixed way, A with T and G with C, so each strand's sequence determines the complementary strand.",
      "explain": "Base pairing is fixed (A–T, G–C), so one strand's sequence spells out the other. That is how DNA is copied."
    },
    {
      "kind": "choice",
      "prompt": "Which bases are purines (two rings)?",
      "options": [
        "A and G",
        "C and T",
        "A and T",
        "G and C"
      ],
      "answer": 0,
      "explain": "Adenine and guanine are purines. Cytosine and thymine are pyrimidines, with one ring."
    }
  ],
  cameraOrbit: '0deg 8deg auto',
  layers: [
    {label: 'Backbone', meshes: ['Backbone', 'Phosphate']},
    {label: 'A–T pairs', meshes: ['Adenine', 'Thymine']},
    {label: 'G–C pairs', meshes: ['Guanine', 'Cytosine']},
  ],
  parts: [
    {
      id: 'backbone',
      name: 'Sugar–phosphate backbone',
      hint: '×2',
      meshes: ['Backbone'],
      facts: [
        {label: 'Sugar', value: 'deoxyribose'},
        {label: 'Strands', value: '2, antiparallel'},
        {label: 'Diameter', value: '≈ 2 nm'},
        {label: 'Rise per pair', value: '0.34 nm'},
      ],
      notes:
        'Each strand has a backbone of alternating sugar (deoxyribose) and phosphate groups. The two strands run in opposite directions, which is called antiparallel, and wind around each other in a right-handed double helix about 2 nm wide. B-DNA makes one full turn about every 10.5 base pairs; this figure shows 10.',
    },
    {
      id: 'phosphate',
      name: 'Phosphate group',
      hint: '−1',
      meshes: ['Phosphate'],
      facts: [
        {label: 'Charge', value: '−1 each'},
        {label: 'Link', value: 'phosphodiester'},
      ],
      notes:
        'Phosphate groups link the sugar of one nucleotide to the next through phosphodiester bonds. Each carries a negative charge, so the outside of DNA is negatively charged and attracts positive ions and DNA-binding proteins.',
    },
    {
      id: 'adenine',
      name: 'Adenine · A',
      hint: 'pairs with T',
      meshes: ['Adenine'],
      facts: [
        {label: 'Type', value: 'purine (2 rings)'},
        {label: 'Pairs with', value: 'T'},
        {label: 'Hydrogen bonds', value: '2'},
      ],
      notes:
        'Adenine (A) is a purine, a base with two rings. It always pairs with thymine across the helix, held together by two hydrogen bonds.',
    },
    {
      id: 'thymine',
      name: 'Thymine · T',
      hint: 'pairs with A',
      meshes: ['Thymine'],
      facts: [
        {label: 'Type', value: 'pyrimidine (1 ring)'},
        {label: 'Pairs with', value: 'A'},
        {label: 'Hydrogen bonds', value: '2'},
      ],
      notes:
        'Thymine (T) is a pyrimidine, a base with a single ring. It pairs with adenine through two hydrogen bonds. In RNA, uracil takes its place.',
    },
    {
      id: 'guanine',
      name: 'Guanine · G',
      hint: 'pairs with C',
      meshes: ['Guanine'],
      facts: [
        {label: 'Type', value: 'purine (2 rings)'},
        {label: 'Pairs with', value: 'C'},
        {label: 'Hydrogen bonds', value: '3'},
      ],
      notes:
        'Guanine (G) is a purine. It pairs with cytosine through three hydrogen bonds, so G–C pairs hold together more strongly than A–T pairs.',
    },
    {
      id: 'cytosine',
      name: 'Cytosine · C',
      hint: 'pairs with G',
      meshes: ['Cytosine'],
      facts: [
        {label: 'Type', value: 'pyrimidine (1 ring)'},
        {label: 'Pairs with', value: 'G'},
        {label: 'Hydrogen bonds', value: '3'},
      ],
      notes:
        'Cytosine (C) is a pyrimidine that pairs with guanine through three hydrogen bonds. Because every A faces a T and every G faces a C, one strand is enough to rebuild the other, which is how DNA is copied.',
    },
  ],
};
