import type {Figure} from '../../types';

// Units: schematic spatial scale (bar magnet length 2.4 units along X).
// Magnetic flux obeys Gauss's law for magnetism (∇·B = 0): every field line forms a closed loop,
// leaving N and entering S outside, and returning from S to N inside the magnet.
const script = String.raw`
box('NorthPole', [0.6, 0, 0], [1.2, 0.56, 0.56], 0xd9534f, {
  transparent: true, opacity: 0.58, depthWrite: false, roughness: 0.4,
});
box('SouthPole', [-0.6, 0, 0], [1.2, 0.56, 0.56], 0x3b6fd9, {
  transparent: true, opacity: 0.58, depthWrite: false, roughness: 0.4,
});

// Internal return flux lines pointing from South (-X) to North (+X).
const offsets = [[0, 0.11, 0.11], [0, -0.11, 0.11], [0, 0, -0.12]];
offsets.forEach(([_, oy, oz], i) => {
  arrow('InternalFlux_' + (i + 1), [-1.0, oy, oz], [1.0, oy, oz], 0xf0ad4e, 0.026);
});

// Exterior B-field loops in four planes around the magnet axis (N -> S outside).
const planes = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
let loopIdx = 0;
for (const phi of planes) {
  for (const amp of [0.95, 1.55]) {
    loopIdx++;
    const pts = [];
    for (let s = 0; s <= 28; s++) {
      const t = (s / 28) * Math.PI;
      const x = 1.15 * Math.cos(t);
      const r = 0.22 + amp * Math.sin(t);
      pts.push([x, r * Math.cos(phi), r * Math.sin(phi)]);
    }
    tube('ExteriorLoop_' + loopIdx, pts, 0.02, 0x4fae5c);
    const rMid = 0.22 + amp;
    const cy = rMid * Math.cos(phi), cz = rMid * Math.sin(phi);
    arrow('ExteriorArrow_' + loopIdx, [0.22, cy, cz], [-0.22, cy, cz], 0x2c6b33, 0.032);
  }
}

// Compass probe above the equator: needle points along local B (-X, toward South pole).
cylinder('CompassProbe_housing', [0, 1.18, 0], [0, 1.28, 0], 0.26, 0x8e9894, { roughness: 0.4 });
arrow('CompassProbe_needle', [0.19, 1.31, 0], [-0.21, 1.31, 0], 0xd9534f, 0.024);
`;

export const barMagnet: Figure = {
  id: 'bar-magnet',
  number: 18,
  title: 'Bar magnet dipole',
  subject: 'Physics',
  caption: 'Magnetic dipole · closed flux loops',
  verified: true,
  script,
  cameraOrbit: '22deg 20deg auto',
  parts: [
    {
      id: 'north-pole',
      name: 'North pole (N)',
      hint: 'flux exits',
      meshes: ['NorthPole'],
      anchor: [0.85, 0.34, 0.34],
      facts: [
        {label: 'Exterior field', value: 'points outward'},
        {label: 'Behavior', value: 'repels N, attracts S'},
        {label: 'Monopoles', value: 'none observed'},
      ],
      notes:
        'By convention, exterior magnetic field lines emerge from the north pole of a magnet. Cutting a bar magnet in half does not isolate a north pole; it produces two smaller dipoles, each with its own north and south poles.',
    },
    {
      id: 'south-pole',
      name: 'South pole (S)',
      hint: 'flux enters',
      meshes: ['SouthPole'],
      anchor: [-0.85, 0.34, 0.34],
      facts: [
        {label: 'Exterior field', value: 'points inward'},
        {label: 'Behavior', value: 'repels S, attracts N'},
      ],
      notes:
        'Exterior magnetic field lines converge into the south pole. Inside the magnet, those lines continue straight back to the north pole rather than terminating on magnetic charges.',
    },
    {
      id: 'exterior-field',
      name: 'Exterior B-field loops',
      hint: 'N → S outside',
      meshes: ['ExteriorLoop', 'ExteriorArrow'],
      anchor: [0.0, -1.75, 0.05],
      facts: [
        {label: 'Direction', value: 'N → S outside'},
        {label: 'Density', value: 'stronger near poles'},
        {label: 'SI unit', value: 'tesla (T)'},
      ],
      notes:
        'Outside the bar magnet, magnetic field lines arc smoothly from the north pole to the south pole. Field lines are crowded closest together near the poles, where the magnetic field strength |B| is greatest.',
    },
    {
      id: 'internal-flux',
      name: 'Internal return flux',
      hint: 'S → N inside',
      meshes: ['InternalFlux'],
      anchor: [0.0, 0.14, 0.28],
      facts: [
        {label: 'Direction', value: 'S → N inside'},
        {label: 'Gauss’s law', value: '∇ · B = 0'},
      ],
      notes:
        'Inside the ferromagnetic core, the magnetic field points from the south pole back to the north pole. This guarantees every magnetic field line forms a continuous closed loop with zero net flux through any closed surface.',
    },
    {
      id: 'compass-probe',
      name: 'Compass needle probe',
      hint: 'aligns with B',
      meshes: ['CompassProbe'],
      anchor: [0.0, 1.46, 0.15],
      facts: [
        {label: 'Torque', value: 'τ = μ × B'},
        {label: 'Alignment', value: 'north tip → B'},
      ],
      notes:
        'A compass needle is a tiny magnetic dipole free to rotate. Its north-seeking tip experiences a torque τ = μ × B that aligns it tangent to the local magnetic field line—pointing away from N and toward S here.',
    },
  ],
  layers: [
    {label: 'Exterior field loops', meshes: ['ExteriorLoop', 'ExteriorArrow']},
    {label: 'Internal return flux', meshes: ['InternalFlux']},
    {label: 'Compass probe', meshes: ['CompassProbe']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the region where exterior magnetic field lines emerge from the magnet.',
      answer: 'north-pole',
      explain:
        'Exterior magnetic field lines leave the north (red) pole and curve around to enter the south (blue) pole.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the flux arrows showing how magnetic field lines close inside the material.',
      answer: 'internal-flux',
      explain:
        'Inside the magnet, the field returns from S to N so that every field line forms an unbroken closed loop.',
    },
    {
      kind: 'choice',
      prompt: 'Which way does a compass needle point when placed directly beside the equator of the bar magnet?',
      options: [
        'Toward the north pole of the bar magnet',
        'Toward the south pole of the bar magnet',
        'Straight away from the magnet',
        'It spins continuously',
      ],
      answer: 1,
      explain:
        'Above the equator, the exterior field points from N toward S, so the compass needle aligns pointing toward the south pole.',
    },
    {
      kind: 'choice',
      prompt: 'What does Gauss’s law for magnetism (∇ · B = 0) imply about magnetic field lines?',
      options: [
        'They always start on positive charges',
        'They always end on the south pole',
        'They always form closed loops with no monopoles',
        'They exist only outside conductors',
      ],
      answer: 2,
      explain:
        'Zero divergence means no net magnetic charge (monopole) exists, so magnetic field lines never begin or end—they form closed loops.',
    },
    {
      kind: 'type',
      prompt: 'Why can you not isolate a single north pole by snapping a bar magnet in half?',
      answer:
        'Magnetism comes from microscopic atomic current loops and electron spins aligned throughout the material, so each broken piece still has flux entering one end (S) and leaving the other (N).',
      explain:
        'The dipole field comes from aligned atomic magnetic dipoles inside the magnet; splitting the bar merely exposes a new south face on one half and a new north face on the other.',
    },
  ],
};
