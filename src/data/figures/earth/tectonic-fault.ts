import type {Figure} from '../../types';

// Units: schematic crustal block (~4.2 units wide, ~2.0 units tall; fault dip = 60° from horizontal).
// Key textbook values: normal fault forms under extensional stress; hanging wall (above fault plane)
// moves down relative to footwall (below fault plane); marker bed reveals vertical throw & dip slip.
const script = String.raw`
const TAN30 = Math.tan(30 * Math.PI / 180);
const strataColors = [0x6f7a76, 0x8e9894, 0xb7bdba, 0x7a8581, 0xd9534f, 0x9aa3a0];
const BED_H = 0.22;

function addStrataBlock(prefix, side, yOffset) {
  strataColors.forEach((col, i) => {
    const y = -0.55 + i * BED_H + yOffset;
    const xEdge = -y * TAN30;
    const xOuter = side * 1.95;
    const w = Math.abs(xOuter - xEdge);
    const cx = (xOuter + xEdge) / 2;
    const key = i === 4 ? 'MarkerBed_' + prefix : (side < 0 ? 'Footwall_' : 'HangingWall_') + i;
    box(key, [cx, y, 0], [w, BED_H - 0.008, 1.5], col);
  });
}

addStrataBlock('L', -1, 0.16);
addStrataBlock('R', 1, -0.32);

const fp = box('FaultPlane', [0, 0, 0], [0.04, 2.35, 1.66], 0xf08c2e, {
  material: translucent(0xf08c2e, 0.36),
});
const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 30 * Math.PI / 180);
fp.quaternion.copy(q);

arrow('SlipVector_down', [-0.1, 0.44, 0.86], [0.28, -0.22, 0.86], 0xf04a0e, 0.036);
arrow('SlipVector_up', [-0.08, -0.22, 0.86], [-0.46, 0.44, 0.86], 0xf04a0e, 0.036);

cylinder('DipAngle_ref', [-0.55, 0.95, 0.8], [0.35, 0.95, 0.8], 0.015, 0x101614);
arc('DipAngle', [-0.55, 0.95, 0.8], [1, 0, 0], [0.5, -0.866, 0], 0.48, 0x101614);
`;

export const tectonicFault: Figure = {
  id: 'tectonic-fault',
  number: 36,
  title: 'Tectonic fault block',
  subject: 'Earth science',
  caption: 'Normal fault · hanging wall · dip slip',
  verified: true,
  script,
  cameraOrbit: '24deg 18deg auto',
  layers: [
    {label: 'Fault blocks', meshes: ['Footwall', 'HangingWall']},
    {label: 'Marker bed', meshes: ['MarkerBed']},
    {label: 'Fault plane & vectors', meshes: ['FaultPlane', 'SlipVector', 'DipAngle']},
  ],
  parts: [
    {
      id: 'footwall',
      name: 'Footwall block',
      hint: 'below fault',
      meshes: ['Footwall'],
      anchor: [-1.25, 0.08, 0.8],
      facts: [
        {label: 'Position', value: 'beneath fault plane'},
        {label: 'Relative motion', value: 'upward (normal fault)'},
      ],
      notes:
        'The footwall is the rock block lying beneath an inclined fault plane—named by miners who stood on it while tunneling along an ore-bearing fault. In a normal fault, the footwall remains relatively elevated as the opposite block drops.',
    },
    {
      id: 'hanging-wall',
      name: 'Hanging wall block',
      hint: 'drops down',
      meshes: ['HangingWall'],
      anchor: [1.25, -0.28, 0.8],
      facts: [
        {label: 'Position', value: 'above fault plane'},
        {label: 'Relative motion', value: 'downward (normal fault)'},
        {label: 'Stress regime', value: 'extension / tension'},
      ],
      notes:
        'The hanging wall sits above the sloping fault plane (overhead to a miner in the fault tunnel). Under crustal extension—such as in rift valleys and the Basin and Range—the hanging wall slides downward along the dip.',
    },
    {
      id: 'fault-plane',
      name: 'Fault plane',
      hint: '60° dip',
      meshes: ['FaultPlane'],
      anchor: [-0.02, 0.55, 0.86],
      facts: [
        {label: 'Dip angle', value: '60° from horizontal'},
        {label: 'Fault type', value: 'dip-slip (normal)'},
      ],
      notes:
        'The fault plane is the planar fracture surface separating the two crustal blocks along which shear slip occurs. Sudden brittle slip along locked fault planes releases stored elastic strain energy as earthquakes.',
    },
    {
      id: 'marker-bed',
      name: 'Offset marker bed',
      hint: 'dip-slip throw',
      meshes: ['MarkerBed'],
      anchor: [-1.18, 0.48, 0.8],
      facts: [
        {label: 'Throw', value: 'vertical displacement'},
        {label: 'Heave', value: 'horizontal extension'},
      ],
      notes:
        'A distinctive sedimentary stratum—here the red marker bed—acts as a geological reference horizon across the fault. Measuring the step from the footwall bed down to its displaced counterpart on the hanging wall reveals both vertical throw and horizontal extension.',
    },
    {
      id: 'slip-vector',
      name: 'Slip vectors',
      hint: 'normal fault',
      meshes: ['SlipVector'],
      anchor: [0.34, -0.18, 0.94],
      facts: [
        {label: 'Motion', value: 'parallel to dip'},
        {label: 'Normal vs reverse', value: 'hanging wall down vs up'},
      ],
      notes:
        'The paired arrows indicate relative dip-slip movement parallel to the fault plane’s slope. Because the hanging wall moves down-dip relative to the footwall, this geometry defines a normal fault rather than a reverse or strike-slip fault.',
    },
    {
      id: 'dip-angle',
      name: 'Dip angle',
      hint: '60°',
      meshes: ['DipAngle'],
      anchor: [-0.1, 0.88, 0.86],
      facts: [
        {label: 'Measured from', value: 'horizontal plane'},
        {label: 'Typical normal dip', value: '45°–75°'},
      ],
      notes:
        'Dip is the acute angle measured downward from a horizontal reference line to the steepest inclination of the fault plane. Normal faults typically dip steeply (~60°), whereas compressional thrust faults dip gently (<45°).',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the block resting above the inclined fault plane that slides downward in a normal fault.',
      answer: 'hanging-wall',
      explain: 'The hanging wall lies above the fault plane and drops relative to the footwall under crustal extension.',
    },
    {
      kind: 'choice',
      prompt: 'What tectonic stress regime creates a normal fault like the one shown?',
      options: [
        'Compressional stress',
        'Extensional (tensional) stress',
        'Pure horizontal shear',
        'Hydrostatic compression only',
      ],
      answer: 1,
      explain: 'Pulling the crust apart (extension) lets the hanging wall drop down the inclined fault plane, lengthening the crust.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the offset sedimentary layer used to measure displacement across the fault.',
      answer: 'marker-bed',
      explain: 'Tracing a matching marker bed on both sides shows the direction and magnitude of fault slip.',
    },
    {
      kind: 'choice',
      prompt: 'In a reverse fault (formed under compression), how does the hanging wall move?',
      options: [
        'Downward along the dip',
        'Upward over the footwall',
        'Strictly sideways with zero vertical throw',
        'It melts into the asthenosphere',
      ],
      answer: 1,
      explain: 'Horizontal compression pushes the hanging wall upward over the footwall, shortening the crust.',
    },
    {
      kind: 'type',
      prompt: 'How do geologists tell a normal fault from a reverse fault in a rock outcrop?',
      answer: 'They trace an offset marker bed across the angled fault plane: if the hanging wall (above the plane) moved down relative to the footwall, it is a normal fault; if it moved up, it is a reverse fault.',
      explain: 'Identifying which block sits above the dipping plane (hanging wall) and checking its offset direction classifies the fault.',
    },
  ],
};
