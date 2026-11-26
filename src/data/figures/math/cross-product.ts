import type {Figure} from '../../types';

// Units: arbitrary vector units. Origin O = [-0.85, -0.75, -0.65] centers the parallelepiped near [0, 0, 0].
// a = [0.3, 0, 1.2], b = [1.4, 0, 0.2] in XZ plane; θ ≈ 67.8°.
// Exact cross product a × b = [0, 1.62, 0] (+Y up by right-hand rule); third vector c = [0.45, 1.3, 0.35].
const script = String.raw`
const O = [-0.85, -0.75, -0.65];
const a = [0.3, 0, 1.2];
const b = [1.4, 0, 0.2];
const axb = [0, 1.62, 0];
const c = [0.45, 1.3, 0.35];

const add = (u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
const scale = (u, s) => [u[0] * s, u[1] * s, u[2] * s];

const A = add(O, a), B = add(O, b), AB = add(A, b);
const C = add(O, c), AC = add(A, c), BC = add(B, c), ABC = add(AB, c);

// Primary vectors a, b, and perpendicular cross product a × b
arrow('VecA', O, A, 0x3b6fd9, 0.036);
arrow('VecB', O, B, 0x4fae5c, 0.036);
arrow('CrossProd', O, add(O, axb), 0xd9534f, 0.038);

// Third vector c spanning the 3D parallelepiped
arrow('VecC', O, C, 0xf08c2e, 0.032);

// Angle θ between a and b in the base plane
arc('AngleTheta', O, a, b, 0.52, 0x101614);

// Base parallelogram: 2 opposite border edges + thin translucent slats matching exact parallelogram area |a × b|
bond('BasePara_edge1', A, AB, 0.018, 0x46514d);
bond('BasePara_edge2', B, AB, 0.018, 0x46514d);
const bLen = Math.hypot(b[0], b[1], b[2]);
const bDir = new THREE.Vector3(b[0], b[1], b[2]).normalize();
const slats = 7;
for (let i = 0; i < slats; i++) {
  const pos = add(add(O, scale(a, (i + 0.5) / slats)), scale(b, 0.5));
  const slat = box('BasePara_fill_' + (i + 1), pos, [0.16, 0.01, bLen], 0x3b6fd9, {
    material: translucent(0x3b6fd9, 0.18),
  });
  __orient(slat, new THREE.Vector3(0, 0, 1), bDir);
}

// Remaining parallelepiped wireframe edges (9 edges excluding a, b, c and base sides)
const edges = [
  [A, AC], [B, BC], [AB, ABC],
  [C, AC], [C, BC], [AC, ABC], [BC, ABC],
];
edges.forEach(([p, q], i) => bond('Parallelepiped_' + (i + 1), p, q, 0.016, 0x8e9894));
`;

export const crossProduct: Figure = {
  id: 'cross-product',
  number: 49,
  title: 'Vector cross product',
  subject: 'Math',
  caption: 'Cross product · parallelogram · triple volume',
  verified: true,
  cameraOrbit: '24deg 18deg auto',
  script,
  layers: [
    {label: 'Vectors (a, b, a×b)', meshes: ['VecA', 'VecB', 'CrossProd', 'AngleTheta']},
    {label: 'Base parallelogram', meshes: ['BasePara']},
    {label: 'Parallelepiped', meshes: ['VecC', 'Parallelepiped']},
  ],
  parts: [
    {
      id: 'vector-a',
      name: 'Vector a',
      hint: 'first factor',
      meshes: ['VecA'],
      anchor: [-0.72, -0.68, 0.25],
      facts: [
        {label: 'Components', value: '(0.3, 0, 1.2)'},
        {label: 'Length ‖a‖', value: '≈ 1.24'},
        {label: 'Order rule', value: 'a × b = −(b × a)'},
      ],
      notes:
        'Vector a is the first factor in the cross product a × b and forms one side of the base parallelogram. Swapping the order to b × a reverses the direction of the cross product.',
    },
    {
      id: 'vector-b',
      name: 'Vector b',
      hint: 'second factor',
      meshes: ['VecB'],
      anchor: [0.18, -0.72, -0.52],
      facts: [
        {label: 'Components', value: '(1.4, 0, 0.2)'},
        {label: 'Length ‖b‖', value: '≈ 1.41'},
        {label: 'Coplanar with a', value: 'base plane'},
      ],
      notes:
        'Vector b is the second factor and spans the base parallelogram together with a. Any nonzero vectors a and b that are not parallel define a unique plane.',
    },
    {
      id: 'cross-product',
      name: 'Cross product a × b',
      hint: '⊥ to plane',
      meshes: ['CrossProd'],
      anchor: [-0.95, 0.45, -0.65],
      facts: [
        {label: 'Magnitude', value: '‖a‖ ‖b‖ sinθ = 1.62'},
        {label: 'Direction', value: 'right-hand rule (+Y)'},
        {label: 'Orthogonality', value: '(a × b) · a = (a × b) · b = 0'},
      ],
      notes:
        'The cross product a × b points perpendicular to both a and b, given by curling the right-hand fingers from a toward b. Its length equals the area of the parallelogram spanned by a and b.',
    },
    {
      id: 'angle-theta',
      name: 'Angle θ',
      hint: '67.8°',
      meshes: ['AngleTheta'],
      anchor: [-0.42, -0.75, -0.15],
      facts: [
        {label: 'Value', value: '≈ 67.8°'},
        {label: 'Maximum |a × b|', value: 'θ = 90° (sinθ = 1)'},
        {label: 'Zero cross product', value: 'θ = 0° or 180°'},
      ],
      notes:
        'The interior angle θ between a and b governs the sine factor in ‖a‖ ‖b‖ sinθ. Parallel or antiparallel vectors have sinθ = 0, so their cross product is the zero vector.',
    },
    {
      id: 'base-parallelogram',
      name: 'Base parallelogram',
      hint: 'area ‖a × b‖',
      meshes: ['BasePara'],
      anchor: [0.22, -0.75, 0.35],
      facts: [
        {label: 'Area', value: '‖a × b‖ = 1.62'},
        {label: 'Triangle area', value: '½ ‖a × b‖ = 0.81'},
      ],
      notes:
        'The shaded parallelogram spanned by a and b has area equal to the magnitude of their cross product. Half of this parallelogram gives the area of the triangle with sides a and b.',
    },
    {
      id: 'vector-c',
      name: 'Third vector c',
      hint: 'height edge',
      meshes: ['VecC'],
      anchor: [-0.62, 0.15, -0.45],
      facts: [
        {label: 'Components', value: '(0.45, 1.3, 0.35)'},
        {label: 'Vertical height', value: '1.30'},
        {label: 'Triple product', value: 'c · (a × b) ≈ 2.11'},
      ],
      notes:
        'Adding a third non-coplanar vector c lifts the base parallelogram into three dimensions. Projecting c onto the normal vector a × b gives the perpendicular height of the solid.',
    },
    {
      id: 'parallelepiped',
      name: 'Parallelepiped edges',
      hint: 'vol |c·(a×b)|',
      meshes: ['Parallelepiped'],
      anchor: [0.88, 0.45, 0.65],
      facts: [
        {label: 'Volume', value: '|c · (a × b)| ≈ 2.11'},
        {label: 'Determinant', value: '|det[a, b, c]|'},
      ],
      notes:
        'The slanted box formed by a, b, and c is a parallelepiped whose volume equals the absolute scalar triple product |c · (a × b)|. When all three vectors lie in one plane, the volume collapses to zero.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the vector that is perpendicular to both a and b.',
      answer: 'cross-product',
      explain: 'The red vector a × b stands upright perpendicular to the base plane spanned by a and b.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the shaded region whose area equals ‖a × b‖.',
      answer: 'base-parallelogram',
      explain: 'The blue base parallelogram spanned by a and b has area ‖a‖ ‖b‖ sinθ = ‖a × b‖.',
    },
    {
      kind: 'choice',
      prompt: 'What happens to a × b if you reverse the order to b × a?',
      options: [
        'It stays identical',
        'It reverses direction: −(a × b)',
        'Its magnitude becomes zero',
        'It becomes parallel to a',
      ],
      answer: 1,
      explain: 'The cross product is anticommutative: b × a = −(a × b), keeping the same length but flipping the sign.',
    },
    {
      kind: 'choice',
      prompt: 'Which expression gives the volume of the parallelepiped spanned by a, b, and c?',
      options: ['‖a + b + c‖', '|c · (a × b)|', '|a · b| ‖c‖', '‖a × b‖ + ‖c‖'],
      answer: 1,
      explain: 'The scalar triple product |c · (a × b)| multiplies the base area ‖a × b‖ by the perpendicular height component of c.',
    },
    {
      kind: 'type',
      prompt: 'Why is the cross product of two parallel nonzero vectors always the zero vector?',
      answer: 'Because the angle between parallel vectors is 0° (or 180°), so sinθ = 0 and the parallelogram they span collapses to zero area.',
      explain: 'With θ = 0° or 180°, sinθ = 0, so ‖a × b‖ = ‖a‖‖b‖sinθ = 0 and no unique plane normal exists.',
    },
  ],
};
