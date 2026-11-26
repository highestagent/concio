import type {Figure} from '../../types';

// Units: schematic meters (chord c = 2.4 m, span 2.2 m, angle of attack alpha = 12 deg).
// NACA 4415 cambered profile built from spanwise thickness stations; freestream flows +X.
const script = String.raw`
const C = 2.4, SPAN = 2.2, ALPHA = 12 * Math.PI / 180;
const ca = Math.cos(ALPHA), sa = Math.sin(ALPHA);
const toWorld = (u, y) => {
  const lx = (u - 0.42) * C, ly = y * C;
  return [lx * ca + ly * sa, -lx * sa + ly * ca, 0];
};

// NACA 4415 thickness & camber stations along chord.
for (let i = 0; i < 20; i++) {
  const u = 0.025 + (i / 19) * 0.945;
  const yt = 5 * 0.15 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1015 * u * u * u * u);
  const yc = u < 0.4 ? (0.04 / 0.16) * (0.8 * u - u * u) : (0.04 / 0.36) * (0.2 + 0.8 * u - u * u);
  const p = toWorld(u, yc);
  const cyl = addMesh('Airfoil_' + i, new THREE.CylinderGeometry(yt * C, yt * C, SPAN, 24),
    material(0x7a8581, { metalness: 0.35, roughness: 0.42 }), p);
  cyl.rotation.x = Math.PI / 2;
}

// Upper (low-pressure, fast) and lower (high-pressure) streamlines across 3 span planes.
const zs = [-0.65, 0, 0.65];
zs.forEach((z, idx) => {
  const upPts = [
    [-2.1, 0.38, 0], [-1.1, 0.45, 0], [-0.3, 0.56, 0], [0.55, 0.42, 0], [1.45, 0.04, 0], [2.2, -0.18, 0],
  ].map((p) => new THREE.Vector3(p[0], p[1] - 0.34, 0));
  addMesh('StreamUpper_' + idx, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upPts), 40, 0.026, 10, false),
    material(0x3b6fd9), [0, 0.34, z]);

  const loPts = [
    [-2.1, -0.25, 0], [-1.1, -0.28, 0], [-0.2, -0.35, 0], [0.65, -0.38, 0], [1.45, -0.4, 0], [2.2, -0.48, 0],
  ].map((p) => new THREE.Vector3(p[0], p[1] + 0.34, 0));
  addMesh('StreamLower_' + idx, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loPts), 40, 0.026, 10, false),
    material(0x5fa8d3), [0, -0.34, z]);
});

// Angle of attack reference lines and arc at front wingtip z = 1.14.
const le = toWorld(0, 0), te = toWorld(1, 0);
bond('AttackLine_Chord', [le[0], le[1], 1.14], [te[0], te[1], 1.14], 0.016, 0x101614);
bond('AttackLine_Flow', [-1.25, te[1], 1.14], [te[0], te[1], 1.14], 0.014, 0x5f6a66);
arc('AttackArc', [te[0], te[1], 1.14], [-1, 0, 0], [-ca, sa, 0], 1.05, 0x101614);

// Aerodynamic force vectors: Lift (up), Drag (aft), Weight (down), Thrust (forward).
arrow('ForceLift', [0, 0.16, 0], [0, 1.72, 0], 0x4fae5c, 0.042);
arrow('ForceDrag', [0.35, 0.02, 0], [1.45, 0.02, 0], 0xd9534f, 0.036);
arrow('ForceWeight', [0, -0.18, 0], [0, -1.48, 0], 0x5f6a66, 0.042);
arrow('ForceThrust', [-0.4, 0.02, 0], [-1.62, 0.02, 0], 0xf0ad4e, 0.036);
`;

export const airfoilLift: Figure = {
  id: 'airfoil-lift',
  number: 41,
  title: 'Airfoil & lift',
  subject: 'Engineering',
  caption: 'Cambered wing · α = 12° · 4 forces',
  verified: true,
  cameraOrbit: '18deg 14deg auto',
  script,
  parts: [
    {
      id: 'airfoil',
      name: 'Cambered airfoil wing',
      hint: 'NACA 4415',
      meshes: ['Airfoil'],
      facts: [
        {label: 'Profile', value: 'NACA 4415 (15% thick)'},
        {label: 'Camber', value: '4% at 40% chord'},
        {label: 'Trailing edge', value: 'Kutta downwash'},
      ],
      notes:
        'A cambered airfoil has greater curvature on its upper surface than on its lower surface, with a rounded leading edge and a sharp trailing edge. Smooth flow leaving the sharp trailing edge (the Kutta condition) establishes circulation and downward deflection of the air.',
    },
    {
      id: 'upper-flow',
      name: 'Upper airflow streamlines',
      hint: 'low pressure',
      meshes: ['StreamUpper'],
      anchor: [0.05, 0.58, 0.65],
      facts: [
        {label: 'Local speed', value: 'accelerated (> V_∞)'},
        {label: 'Static pressure', value: 'suction (p < p_∞)'},
        {label: 'Lift share', value: '~65–75% of total lift'},
      ],
      notes:
        'Streamlines compress over the curved upper surface as air accelerates to follow the convex contour. By Bernoulli’s principle and streamline curvature, higher local velocity corresponds to lower static pressure above the wing—creating strong upward suction.',
    },
    {
      id: 'lower-flow',
      name: 'Lower airflow streamlines',
      hint: 'high pressure',
      meshes: ['StreamLower'],
      anchor: [0.05, -0.38, 0.65],
      facts: [
        {label: 'Local speed', value: 'slower (< V_∞)'},
        {label: 'Static pressure', value: 'positive (p > p_∞)'},
        {label: 'Wake', value: 'deflected downward'},
      ],
      notes:
        'Air striking the pitched underside slows down slightly and turns downward toward the trailing edge, maintaining higher static pressure underneath. Together with the upper suction, this upward pressure difference produces net lift while imparting downward momentum to the wake.',
    },
    {
      id: 'angle-of-attack',
      name: 'Angle of attack (α)',
      hint: 'α = 12°',
      meshes: ['AttackArc', 'AttackLine'],
      anchor: [-0.4, 0.08, 1.14],
      facts: [
        {label: 'Shown angle α', value: '12°'},
        {label: 'Lift slope', value: 'C_L ≈ 2π·α (radians)'},
        {label: 'Stall limit', value: '~15° – 18°'},
      ],
      notes:
        'Angle of attack α is the angle between the airfoil’s chord line and the oncoming freestream velocity. Increasing α boosts lift roughly linearly up to the critical stall angle (~15°), beyond which upper-surface boundary layer separation causes lift to drop sharply.',
    },
    {
      id: 'lift-drag',
      name: 'Lift & drag vectors',
      hint: 'L ⊥ V, D ∥ V',
      meshes: ['ForceLift', 'ForceDrag'],
      facts: [
        {label: 'Lift direction', value: '⊥ to freestream'},
        {label: 'Drag direction', value: '∥ to freestream (aft)'},
        {label: 'Cruise L/D ratio', value: '15 – 20 (airliners)'},
      ],
      notes:
        'By definition, aerodynamic Lift acts perpendicular to the oncoming airflow while Drag acts parallel to it in the downstream direction. Drag combines skin-friction shear, pressure form drag, and lift-induced vortex drag.',
    },
    {
      id: 'weight-thrust',
      name: 'Weight & thrust vectors',
      hint: 'W & T balance',
      meshes: ['ForceWeight', 'ForceThrust'],
      facts: [
        {label: 'Level flight', value: 'L = W and T = D'},
        {label: 'Weight', value: 'gravity (m·g)'},
        {label: 'Thrust', value: 'propulsion forward'},
      ],
      notes:
        'In steady, unaccelerated level flight, upward lift equals downward weight (L = W) and forward thrust equals aft drag (T = D). Excess thrust above drag allows an aircraft to accelerate or climb.',
    },
  ],
  layers: [
    {label: 'Wing & angle α', meshes: ['Airfoil', 'AttackArc', 'AttackLine']},
    {label: 'Airflow streamlines', meshes: ['StreamUpper', 'StreamLower']},
    {label: '4 Force vectors', meshes: ['ForceLift', 'ForceDrag', 'ForceWeight', 'ForceThrust']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the airflow streamlines that speed up and create a low-pressure suction region.',
      answer: 'upper-flow',
      explain: 'Upper streamlines compress and accelerate over the cambered top surface, lowering static pressure.',
    },
    {
      kind: 'choice',
      prompt: 'By definition, how is the Lift force vector oriented?',
      options: [
        'Always perpendicular to the wing chord line',
        'Perpendicular to the oncoming freestream airflow',
        'Parallel to the trailing edge',
        'Opposite to thrust',
      ],
      answer: 1,
      explain: 'Lift is defined perpendicular to the relative wind (freestream), while drag is parallel to it.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the geometric angle between the wing chord line and the oncoming airflow.',
      answer: 'angle-of-attack',
      explain: 'The angle of attack α sets how strongly the airfoil deflects the incoming flow.',
    },
    {
      kind: 'choice',
      prompt: 'What happens if the angle of attack α is raised past the critical stall angle (~15°–18°)?',
      options: [
        'Lift increases toward infinity',
        'The airflow separates from the upper surface, causing lift to drop and drag to spike',
        'Drag drops to zero',
        'Weight reverses direction',
      ],
      answer: 1,
      explain: 'Excessive adverse pressure gradient detaches the upper boundary layer (aerodynamic stall).',
    },
    {
      kind: 'type',
      prompt: 'Explain how both Bernoulli’s principle and Newton’s third law describe aerodynamic lift on a wing.',
      answer: 'Faster, lower-pressure air above and higher-pressure air below create a net upward pressure force (Bernoulli), which matches the upward reaction to deflecting air downward in the wake (Newton).',
      explain: 'Pressure integration around the wing and downward momentum change of the air are two consistent views of the same lift force.',
    },
  ],
};
