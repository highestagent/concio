import type {Figure} from '../../types';

// Units: schematic spatial scale. Uniform magnetic field B along +X, charge +q moving in XZ plane
// at angle θ = 55° from B, producing upward Lorentz force F = q(v × B) along +Y of magnitude qvB sin(θ).
const script = String.raw`
const THETA = (55 * Math.PI) / 180;
const vDir = [Math.cos(THETA), 0, Math.sin(THETA)];

sphere('PositiveCharge', [0, 0, 0], 0.22, 0xd9534f);

// Uniform magnetic field B along +X (grid of parallel arrows plus axis reference at charge).
const grid = [[-0.85, -0.85], [-0.85, 0.85], [0.85, -0.85], [0.85, 0.85]];
grid.forEach(([y, z], i) => {
  arrow('MagneticField_' + (i + 1), [-1.6, y, z], [1.6, y, z], 0x3b6fd9, 0.024);
});
arrow('MagneticField_axis', [0.22, 0, 0], [1.6, 0, 0], 0x3b6fd9, 0.026);

// Velocity v in XZ plane and Lorentz force F = q(v x B) straight up (+Y).
arrow('VelocityVector', [0, 0, 0], along([0, 0, 0], vDir, 1.55), 0x4fae5c, 0.036);
arrow('LorentzForce', [0, 0, 0], [0, 1.45, 0], 0xf0ad4e, 0.042);

// Angle θ arc between B (+X) and v in the XZ plane.
arc('AngleTheta', [0, 0, 0], [1, 0, 0], vDir, 0.72, 0x101614);
const midDir = [Math.cos(THETA / 2), 0, Math.sin(THETA / 2)];
sphere('AngleTheta_dot', along([0, 0, 0], midDir, 0.72), 0.042, 0x101614);
`;

export const lorentzForce: Figure = {
  id: 'lorentz-force',
  number: 19,
  title: 'Lorentz force',
  subject: 'Physics',
  caption: 'F = q(v × B) · right-hand rule',
  verified: true,
  script,
  cameraOrbit: '28deg 22deg auto',
  parts: [
    {
      id: 'positive-charge',
      name: 'Moving charge (+q)',
      hint: 'charge +q',
      meshes: ['PositiveCharge'],
      anchor: [-0.22, -0.18, 0.22],
      facts: [
        {label: 'Sign', value: 'positive (+q)'},
        {label: 'At rest (v = 0)', value: 'F_B = 0'},
        {label: 'Work done by B', value: '0 J (F ⊥ v)'},
      ],
      notes:
        'A magnetic field exerts a force only on a moving charge. Because the magnetic force is always perpendicular to the charge’s velocity, it changes the particle’s direction of motion without changing its speed or kinetic energy.',
    },
    {
      id: 'velocity',
      name: 'Velocity vector (v)',
      hint: 'v (m/s)',
      meshes: ['VelocityVector'],
      anchor: [0.88, 0.14, 1.28],
      facts: [
        {label: 'Components', value: 'v∥ along B, v⊥ ⊥ B'},
        {label: 'Path if θ = 90°', value: 'uniform circle'},
        {label: 'Path if 0 < θ < 90°', value: 'helix'},
      ],
      notes:
        'The velocity vector lies in the horizontal plane at an angle θ to the magnetic field. Only the perpendicular component v sin θ contributes to the magnetic force; the parallel component v cos θ drifts unchecked along B.',
    },
    {
      id: 'magnetic-field',
      name: 'Magnetic field (B)',
      hint: 'uniform B',
      meshes: ['MagneticField'],
      anchor: [1.5, 0.92, -0.85],
      facts: [
        {label: 'Direction', value: '+x (uniform)'},
        {label: 'SI unit', value: 'tesla (T = N/(A·m))'},
      ],
      notes:
        'Parallel, evenly spaced arrows represent a uniform magnetic field B pointing in the +x direction. In a uniform field, the magnitude of the deflecting force depends on the charge, speed, field strength, and sin θ.',
    },
    {
      id: 'magnetic-force',
      name: 'Magnetic force (F)',
      hint: 'q(v × B)',
      meshes: ['LorentzForce'],
      anchor: [0.12, 1.38, 0.08],
      facts: [
        {label: 'Magnitude', value: 'qvB sin θ'},
        {label: 'Direction', value: 'v × B (for +q)'},
        {label: 'For negative −q', value: 'opposite (−y)'},
      ],
      notes:
        'The Lorentz magnetic force F = q(v × B) points straight upward (+y), perpendicular to the plane containing v and B. Point your right-hand fingers along v and curl them toward B: your thumb points along F for a positive charge.',
    },
    {
      id: 'angle-theta',
      name: 'Angle (θ)',
      hint: 'θ = 55°',
      meshes: ['AngleTheta'],
      anchor: [0.68, 0.08, 0.36],
      facts: [
        {label: 'Maximum force', value: 'θ = 90° (sin θ = 1)'},
        {label: 'Zero force', value: 'θ = 0° or 180°'},
      ],
      notes:
        'The angle θ between v and B sets the factor sin θ in F = qvB sin θ. When a charge moves parallel or antiparallel to the magnetic field (θ = 0° or 180°), the cross product vanishes and the magnetic force is zero.',
    },
  ],
  layers: [
    {label: 'Magnetic field B', meshes: ['MagneticField']},
    {label: 'Velocity & angle', meshes: ['VelocityVector', 'AngleTheta']},
    {label: 'Lorentz force F', meshes: ['LorentzForce']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the vector that is always perpendicular to both velocity and the magnetic field.',
      answer: 'magnetic-force',
      explain:
        'The cross product F = q(v × B) is always perpendicular to the plane formed by v and B.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the geometric angle that determines the sin θ factor in qvB sin θ.',
      answer: 'angle-theta',
      explain:
        'The angle θ between the velocity vector v and the magnetic field B sets how much of v is perpendicular to B.',
    },
    {
      kind: 'choice',
      prompt: 'If the positive charge +q is replaced by an electron (−e) with the same v and B, which way does F point?',
      options: [
        'Still upward (+y)',
        'Downward (−y)',
        'Along +x with B',
        'Zero force',
      ],
      answer: 1,
      explain:
        'Flipping the sign of q reverses the direction of F = q(v × B), so a negative charge feels a force in the −y direction.',
    },
    {
      kind: 'choice',
      prompt: 'How much work does a purely magnetic force do on a free moving charge?',
      options: [
        'qvB per meter',
        '½mv²',
        'Zero, because F is perpendicular to v',
        'qvB cos θ',
      ],
      answer: 2,
      explain:
        'Because F ⊥ v at every instant, the instantaneous power F · v = 0, so a magnetic field cannot change the particle’s kinetic energy.',
    },
    {
      kind: 'type',
      prompt: 'What happens to the force and trajectory if the charge enters the field moving parallel to B (θ = 0°)?',
      answer:
        'Because sin(0°) = 0, the magnetic force is zero, so the charge continues moving in a straight line at constant velocity along B.',
      explain:
        'With θ = 0°, v × B = 0 and no magnetic force acts, leaving the charge undeflected in uniform straight-line motion.',
    },
  ],
};
