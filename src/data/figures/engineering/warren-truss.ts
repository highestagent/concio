import type {Figure} from '../../types';

// Units: schematic meters (1 unit = 2 m). Equilateral 60-deg Warren bridge truss:
// span L = 4.8 units (4 bays x 1.2), depth h = 1.04 units, two parallel planes z = +/-0.55.
// Statics under central downward load P: top chord compression (red #D9534F),
// bottom chord tension (blue #3B6FD9), diagonals alternate C/T from supports to midspan.
const script = String.raw`
const H = 1.04, YB = -0.52, YT = 0.52, ZS = [-0.55, 0.55];
const BX = [-2.4, -1.2, 0, 1.2, 2.4];
const TX = [-1.8, -0.6, 0.6, 1.8];
const COMP = 0xd9534f, TENS = 0x3b6fd9;

for (let s = 0; s < 2; s++) {
  const z = ZS[s], tag = s === 0 ? 'B' : 'F';
  // Top chord (3 bays, compression).
  for (let i = 0; i < 3; i++) {
    bond('TopChord_' + tag + i, [TX[i], YT, z], [TX[i + 1], YT, z], 0.055, COMP);
  }
  // Bottom chord (4 bays, tension).
  for (let i = 0; i < 4; i++) {
    bond('BottomChord_' + tag + i, [BX[i], YB, z], [BX[i + 1], YB, z], 0.055, TENS);
  }
  // Alternating compression/tension diagonals.
  const diagColors = [COMP, TENS, COMP, TENS, TENS, COMP, TENS, COMP];
  const pairs = [
    [BX[0], YB, TX[0], YT], [TX[0], YT, BX[1], YB],
    [BX[1], YB, TX[1], YT], [TX[1], YT, BX[2], YB],
    [BX[2], YB, TX[2], YT], [TX[2], YT, BX[3], YB],
    [BX[3], YB, TX[3], YT], [TX[3], YT, BX[4], YB],
  ];
  pairs.forEach((p, i) => {
    bond('Diagonal_' + tag + i, [p[0], p[1], z], [p[2], p[3], z], 0.042, diagColors[i]);
  });
  // Pin joints.
  BX.forEach((x, i) => sphere('PinJoint_B_' + tag + i, [x, YB, z], 0.085, 0x2e3432));
  TX.forEach((x, i) => sphere('PinJoint_T_' + tag + i, [x, YT, z], 0.085, 0x2e3432));
}

// Top lateral struts & roadway deck slab.
TX.forEach((x, i) => bond('TopChord_Cross_' + i, [x, YT, ZS[0]], [x, YT, ZS[1]], 0.036, COMP));
BX.forEach((x, i) => bond('DeckPlate_Beam_' + i, [x, YB, ZS[0]], [x, YB, ZS[1]], 0.04, 0x5f6a66));
box('DeckPlate', [0, YB - 0.05, 0], [5.0, 0.09, 1.25], 0x8e9894, { material: translucent(0x8e9894, 0.55) });

// Central vertical point load P and upward support reactions R_A, R_B = P/2.
arrow('ForceLoad', [0, 0.25, 0], [0, YB + 0.04, 0], 0xf0ad4e, 0.048);
arrow('ForceReaction_L', [-2.4, YB - 0.72, 0], [-2.4, YB - 0.1, 0], 0x4fae5c, 0.045);
arrow('ForceReaction_R', [2.4, YB - 0.72, 0], [2.4, YB - 0.1, 0], 0x4fae5c, 0.045);
`;

export const warrenTruss: Figure = {
  id: 'warren-truss',
  number: 39,
  title: 'Warren bridge truss',
  subject: 'Engineering',
  caption: 'Warren truss · tension & compression',
  verified: true,
  cameraOrbit: '22deg 16deg auto',
  script,
  parts: [
    {
      id: 'top-chord',
      name: 'Top chord (compression)',
      hint: 'compression',
      meshes: ['TopChord'],
      facts: [
        {label: 'Axial state', value: 'compression (red)'},
        {label: 'Geometry', value: '60° equilateral bays'},
        {label: 'Failure check', value: 'Euler buckling'},
      ],
      notes:
        'Under downward gravity loads, the bridge bends downward so its upper edge shortens—putting the entire top chord into axial compression. Engineers size compression chords to resist lateral buckling as well as crushing.',
    },
    {
      id: 'bottom-chord',
      name: 'Bottom chord (tension)',
      hint: 'tension',
      meshes: ['BottomChord'],
      facts: [
        {label: 'Axial state', value: 'tension (blue)'},
        {label: 'Peak force', value: 'midspan bays'},
        {label: 'Failure check', value: 'tensile yield'},
      ],
      notes:
        'The bottom chord stretches along the underside of the bent span, carrying axial tension from support to support. Tension increases toward midspan where the bending moment M is greatest, balanced by the lever arm of truss depth h.',
    },
    {
      id: 'diagonals',
      name: 'Diagonal web members',
      hint: '60° C/T shear',
      meshes: ['Diagonal'],
      facts: [
        {label: 'Inclination', value: '60° equilateral'},
        {label: 'Pattern', value: 'alternating C & T'},
        {label: 'Role', value: 'carries vertical shear'},
      ],
      notes:
        'Equilateral diagonals carry vertical shear force between the chords by alternating between compression (red) and tension (blue) along each bay. Moving a rolling truck across the deck can even reverse the sign of stress in central diagonals.',
    },
    {
      id: 'pin-joints',
      name: 'Pin joints',
      hint: 'axial transfer',
      meshes: ['PinJoint'],
      facts: [
        {label: 'Model assumption', value: 'frictionless pins'},
        {label: 'Equilibrium', value: 'ΣF_x = 0, ΣF_y = 0'},
        {label: 'Result', value: 'pure axial forces'},
      ],
      notes:
        'In classical truss analysis, members meet at pin joints where loads are applied directly to the nodes. Because pins transmit no bending moment, each strut carries purely axial tension or compression rather than bending.',
    },
    {
      id: 'deck',
      name: 'Bridge deck & floor beams',
      hint: 'transfers load',
      meshes: ['DeckPlate'],
      anchor: [-0.6, -0.57, 0.62],
      facts: [
        {label: 'Transverse span', value: 'floor beams'},
        {label: 'Load path', value: 'deck → pins → chords'},
        {label: 'Level', value: 'through-truss deck'},
      ],
      notes:
        'The deck carries roadway traffic and transfers wheel loads sideways through transverse floor beams into the bottom pin joints. Keeping loads at the nodes avoids local bending in the chord members.',
    },
    {
      id: 'loads',
      name: 'Applied load & support reactions',
      hint: 'R = P / 2 each',
      meshes: ['ForceLoad', 'ForceReaction'],
      facts: [
        {label: 'Central load', value: 'P downward (amber)'},
        {label: 'Reactions', value: 'R_A = R_B = P / 2'},
        {label: 'Supports', value: 'pin & roller'},
      ],
      notes:
        'A centered downward load P is balanced by two equal upward support reactions R_A = R_B = P/2 at the bridge abutments. One end sits on a fixed pin while the other uses a roller so thermal expansion creates no extra stress.',
    },
  ],
  layers: [
    {label: 'Chords (C & T)', meshes: ['TopChord', 'BottomChord']},
    {label: 'Diagonals & pins', meshes: ['Diagonal', 'PinJoint']},
    {label: 'Deck & forces', meshes: ['DeckPlate', 'ForceLoad', 'ForceReaction']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the horizontal chord that is always in compression under downward gravity loads.',
      answer: 'top-chord',
      explain: 'Downward bending shortens the upper side of the bridge, placing the top chord in compression.',
    },
    {
      kind: 'choice',
      prompt: 'Why are truss members modeled as meeting at pin joints with loads applied at the nodes?',
      options: [
        'So every member experiences pure axial tension or compression without bending',
        'To double the weight of the deck',
        'To eliminate all support reactions',
        'So top and bottom chords carry identical stress signs',
      ],
      answer: 0,
      explain: 'Frictionless pin joints cannot transmit moments, ensuring forces act strictly along each member’s axis.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the inclined members that carry vertical shear by alternating between compression and tension.',
      answer: 'diagonals',
      explain: 'The 60° diagonal web members transfer shear from midspan toward the supports in an alternating C/T pattern.',
    },
    {
      kind: 'choice',
      prompt: 'For a central downward load P on this symmetric span, what is the upward reaction at each abutment?',
      options: ['P / 4', 'P / 2', 'P', '2·P'],
      answer: 1,
      explain: 'By symmetry and vertical force equilibrium (ΣF_y = 0), each end support carries half the load, P/2.',
    },
    {
      kind: 'type',
      prompt: 'What design hazard governs slender red compression members more strongly than blue tension members?',
      answer: 'Buckling: a compressed strut can bow sideways and collapse suddenly well below the material’s compressive yield strength.',
      explain: 'Slender members in compression fail by lateral buckling (Euler buckling), whereas tension pulls a member straight.',
    },
  ],
};
