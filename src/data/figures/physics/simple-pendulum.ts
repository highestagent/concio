import type {Figure} from '../../types';

// Units: schematic spatial scale (rod length L = 2.1 units, displaced angle θ = 28°).
// Small-angle period T = 2π√(L/g) independent of mass m; at turning point (v = 0),
// radial tension T_rod = mg cos θ and restoring tangential force F_t = -mg sin θ.
const script = String.raw`
const L = 2.1, THETA = (28 * Math.PI) / 180;
const P = [0, 1.45, 0];
const B = [L * Math.sin(THETA), P[1] - L * Math.cos(THETA), 0];

box('PivotSupport_beam', [0, 1.56, 0], [1.4, 0.12, 0.45], 0x5f6a66);
sphere('PivotSupport_pin', P, 0.085, 0x3d4643);
cylinder('PendulumRod', P, B, 0.024, 0x8e9894);
sphere('BobMass', B, 0.23, 0x3d4643, { roughness: 0.35, metalness: 0.4 });

// Forces on bob at turning point θ = 28°: mg = 1.30, T = mg cos θ = 1.15, F_t = mg sin θ = 0.61.
arrow('TensionVector', B, along(B, [-Math.sin(THETA), Math.cos(THETA), 0], 1.15), 0x3b6fd9, 0.034);
arrow('GravityVector', B, [B[0], B[1] - 1.30, 0], 0xd9534f, 0.034);
arrow('RestoringForce', B, along(B, [-Math.cos(THETA), -Math.sin(THETA), 0], 0.61), 0x4fae5c, 0.034);

// Symmetric swing arc from -28° to +28° plus dashed vertical equilibrium reference.
arc('SwingPath_arc', P, [-Math.sin(THETA), -Math.cos(THETA), 0], [Math.sin(THETA), -Math.cos(THETA), 0], L, 0xf0ad4e);
for (let k = 0; k < 6; k++) {
  const y0 = P[1] - 0.18 - k * 0.33;
  cylinder('SwingPath_eq' + (k + 1), [0, y0, 0], [0, y0 - 0.16, 0], 0.013, 0x8e9894);
}
`;

export const simplePendulum: Figure = {
  id: 'simple-pendulum',
  number: 24,
  title: 'Simple pendulum',
  subject: 'Physics',
  caption: 'Restoring torque · small-angle SHM',
  verified: true,
  script,
  cameraOrbit: '16deg 14deg auto',
  parts: [
    {
      id: 'pivot-support',
      name: 'Pivot support',
      hint: 'fixed hinge',
      meshes: ['PivotSupport'],
      anchor: [0.0, 1.66, 0.22],
      facts: [
        {label: 'Pivot torque', value: 'τ = −mgL sin θ'},
        {label: 'Constraint', value: 'fixed radius L'},
      ],
      notes:
        'The fixed pivot holds the top of the rod at a constant height while allowing frictionless rotation in the swing plane. Measuring torque about the pivot eliminates the unknown tension force from the equation of motion.',
    },
    {
      id: 'pendulum-rod',
      name: 'Pendulum rod',
      hint: 'length L',
      meshes: ['PendulumRod'],
      anchor: [0.46, 0.62, 0.06],
      facts: [
        {label: 'Period T', value: '2π √(L / g)'},
        {label: 'Massless ideal', value: 'I = mL²'},
      ],
      notes:
        'In an ideal simple pendulum, the rod or string has negligible mass and fixed length L. The oscillation period depends only on length L and gravitational acceleration g, not on the mass of the bob.',
    },
    {
      id: 'bob-mass',
      name: 'Bob mass (m)',
      hint: 'mass m',
      meshes: ['BobMass'],
      anchor: [1.22, -0.35, 0.14],
      facts: [
        {label: 'Kinetic energy', value: 'max at θ = 0°'},
        {label: 'Potential energy', value: 'mgL(1 − cos θ)'},
      ],
      notes:
        'All mass m is idealized as concentrated at the bob’s center. As the bob swings, gravitational potential energy mgL(1 − cos θ) trades continuously with kinetic energy ½mv², reaching maximum speed at the bottom.',
    },
    {
      id: 'tension-vector',
      name: 'Tension vector (T)',
      hint: 'along rod',
      meshes: ['TensionVector'],
      anchor: [0.42, 0.42, 0.08],
      facts: [
        {label: 'Radial equation', value: 'T − mg cos θ = mv²/L'},
        {label: 'At turning point', value: 'T = mg cos θ'},
      ],
      notes:
        'Tension pulls radially inward along the rod toward the pivot. At the turning point shown (v = 0), T balances only the radial gravity component mg cos θ; at the bottom of the swing, T exceeds mg to supply centripetal force mv²/L.',
    },
    {
      id: 'gravity-vector',
      name: 'Gravity vector (mg)',
      hint: 'mg · down',
      meshes: ['GravityVector'],
      anchor: [1.06, -1.62, 0.06],
      facts: [
        {label: 'Direction', value: 'straight down (−y)'},
        {label: 'Components', value: 'mg cos θ, mg sin θ'},
      ],
      notes:
        'Weight mg acts straight downward at all points along the swing. Decomposing mg into radial (mg cos θ) and tangential (mg sin θ) pieces separates the constraint balance along the rod from the motion along the arc.',
    },
    {
      id: 'restoring-component',
      name: 'Restoring component',
      hint: '−mg sin θ',
      meshes: ['RestoringForce'],
      anchor: [0.42, -0.78, 0.08],
      facts: [
        {label: 'Tangential force', value: 'F_t = −mg sin θ'},
        {label: 'Small angle (θ ≪ 1)', value: 'sin θ ≈ θ (rad)'},
      ],
      notes:
        'The green tangential component −mg sin θ always points back toward the lowest equilibrium position. For small angles (θ ≲ 15°), sin θ ≈ θ, making the restoring force proportional to displacement and producing simple harmonic motion.',
    },
    {
      id: 'swing-path',
      name: 'Swing arc & vertical',
      hint: 'θ = ±28° arc',
      meshes: ['SwingPath'],
      anchor: [-0.72, -0.52, 0.06],
      facts: [
        {label: 'Arc length', value: 's = Lθ'},
        {label: 'Equilibrium', value: 'θ = 0° (vertical)'},
      ],
      notes:
        'Because the rod length L is fixed, the bob traces a circular arc centered on the pivot. The dashed vertical line marks θ = 0°, where restoring force is zero and bob speed is greatest.',
    },
  ],
  layers: [
    {label: 'Force vectors (T, mg, F_t)', meshes: ['TensionVector', 'GravityVector', 'RestoringForce']},
    {label: 'Swing path & vertical', meshes: ['SwingPath']},
    {label: 'Pendulum assembly', meshes: ['PivotSupport', 'PendulumRod', 'BobMass']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the force component that accelerates the bob back toward the equilibrium vertical.',
      answer: 'restoring-component',
      explain:
        'The tangential component F_t = −mg sin θ acts along the arc toward θ = 0°, driving the oscillatory swing.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the radial force exerted by the string or rod toward the pivot.',
      answer: 'tension-vector',
      explain:
        'Tension T acts along the rod toward the pivot, keeping the bob on a circular arc and supplying centripetal acceleration.',
    },
    {
      kind: 'choice',
      prompt: 'If you quadruple the length L of a simple pendulum, what happens to its small-angle period T?',
      options: ['Halves', 'Stays the same', 'Doubles', 'Quadruples'],
      answer: 2,
      explain:
        'Since T = 2π√(L/g), multiplying length L by 4 multiplies the period by √4 = 2.',
    },
    {
      kind: 'choice',
      prompt: 'At which point in the swing is the rod tension T greatest?',
      options: [
        'At the highest turning point',
        'At the lowest point (θ = 0°)',
        'Halfway down',
        'Tension is constant everywhere',
      ],
      answer: 1,
      explain:
        'At θ = 0°, both cos θ = 1 and bob speed v are at their maximum, so T = mg + mv²/L reaches its peak.',
    },
    {
      kind: 'type',
      prompt: 'Why does changing the bob’s mass m leave the pendulum’s period unchanged?',
      answer:
        'Both the gravitational restoring force (−mg sin θ) and the bob’s inertia (m) are proportional to mass m, so m cancels in F = ma.',
      explain:
        'Gravitational mass and inertial mass cancel out: a = F_t/m = −g sin θ is independent of m, so light and heavy bobs swing with the same period.',
    },
  ],
};
