import type {Figure} from '../../types';

// Units: cube half-side h = 0.95 (side length 1.9) centered at [-0.85, 0, 0].
// Inscribed dual octahedron has radius h = 0.95 so its 6 vertices sit at the exact 6 cube face centers.
// Separate reference tetrahedron sits at [1.35, 0, 0] with radius 0.85.
const script = String.raw`
const cx = -0.85, h = 0.95;

// Outer cube (translucent faces + 12 wireframe edges)
box('Cube_body', [cx, 0, 0], [2 * h, 2 * h, 2 * h], 0x3b6fd9, {
  material: translucent(0x3b6fd9, 0.13),
});
const cubeVerts = [];
for (const sx of [-1, 1])
  for (const sy of [-1, 1])
    for (const sz of [-1, 1])
      cubeVerts.push([cx + sx * h, sy * h, sz * h]);

let ce = 0;
for (let i = 0; i < 8; i++) {
  for (let j = i + 1; j < 8; j++) {
    const d2 = (cubeVerts[i][0] - cubeVerts[j][0]) ** 2
      + (cubeVerts[i][1] - cubeVerts[j][1]) ** 2
      + (cubeVerts[i][2] - cubeVerts[j][2]) ** 2;
    if (Math.abs(d2 - 4 * h * h) < 0.01) {
      bond('Cube_edge_' + (++ce), cubeVerts[i], cubeVerts[j], 0.022, 0x46514d);
    }
  }
}

// Inscribed dual octahedron (vertices at cube face centers)
addMesh('Octahedron_body', new THREE.OctahedronGeometry(h, 0), translucent(0xf08c2e, 0.34), [cx, 0, 0]);
const faceCenters = [
  [cx + h, 0, 0], [cx - h, 0, 0],
  [cx, h, 0], [cx, -h, 0],
  [cx, 0, h], [cx, 0, -h],
];
let oe = 0;
for (let i = 0; i < 6; i++) {
  for (let j = i + 1; j < 6; j++) {
    // Opposite vertices have distance 2h; adjacent vertices have distance sqrt(2)*h
    const d2 = (faceCenters[i][0] - faceCenters[j][0]) ** 2
      + (faceCenters[i][1] - faceCenters[j][1]) ** 2
      + (faceCenters[i][2] - faceCenters[j][2]) ** 2;
    if (d2 < 3 * h * h) {
      bond('Octahedron_edge_' + (++oe), faceCenters[i], faceCenters[j], 0.02, 0xd97a3a);
    }
  }
}

// Shared face-center / octahedron-vertex spheres
faceCenters.forEach((p, i) => sphere('FaceVertex_' + (i + 1), p, 0.075, 0xd9534f));

// Dual connection rays: cube vertices (8) <-> octahedron face centers (8)
let dl = 0;
for (const sx of [-1, 1]) {
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const octFaceCenter = [cx + sx * h / 3, sy * h / 3, sz * h / 3];
      const cubeVertex = [cx + sx * h, sy * h, sz * h];
      bond('DualLink_' + (++dl), octFaceCenter, cubeVertex, 0.014, 0x4fae5c);
    }
  }
}

// Separate reference Tetrahedron (self-dual, 4 faces / 4 vertices / 6 edges)
const tx = 1.4, tr = 0.88;
addMesh('Tetrahedron_body', new THREE.TetrahedronGeometry(tr, 0), translucent(0x4fae5c, 0.42), [tx, 0, 0]);
const s = tr / Math.sqrt(3);
const tetVerts = [
  [tx + s, s, s],
  [tx + s, -s, -s],
  [tx - s, s, -s],
  [tx - s, -s, s],
];
let te = 0;
for (let i = 0; i < 4; i++)
  for (let j = i + 1; j < 4; j++)
    bond('Tetrahedron_edge_' + (++te), tetVerts[i], tetVerts[j], 0.02, 0x2c6b33);
`;

export const platonicDuals: Figure = {
  id: 'platonic-duals',
  number: 50,
  title: 'Platonic solids & duals',
  subject: 'Math',
  caption: 'Cube · octahedron dual · tetrahedron',
  verified: true,
  cameraOrbit: '20deg 16deg auto',
  script,
  layers: [
    {label: 'Outer cube', meshes: ['Cube']},
    {label: 'Dual octahedron & links', meshes: ['Octahedron', 'FaceVertex', 'DualLink']},
    {label: 'Reference tetrahedron', meshes: ['Tetrahedron']},
  ],
  parts: [
    {
      id: 'cube',
      name: 'Outer cube',
      hint: '6 F, 8 V, 12 E',
      meshes: ['Cube'],
      anchor: [-1.85, 0.98, 0.85],
      facts: [
        {label: 'Schläfli symbol', value: '{4, 3}'},
        {label: 'Faces / Vertices', value: '6 squares / 8 vertices'},
        {label: 'Euler V − E + F', value: '8 − 12 + 6 = 2'},
      ],
      notes:
        'A cube has 6 square faces, 8 vertices, and 12 edges, with three squares meeting at every vertex. Taking the center of each face produces the vertices of its dual polyhedron.',
    },
    {
      id: 'octahedron',
      name: 'Inscribed octahedron',
      hint: '8 F, 6 V, 12 E',
      meshes: ['Octahedron'],
      anchor: [-0.85, 0.45, 0.65],
      facts: [
        {label: 'Schläfli symbol', value: '{3, 4}'},
        {label: 'Faces / Vertices', value: '8 triangles / 6 vertices'},
        {label: 'Dual partner', value: 'cube'},
      ],
      notes:
        'The regular octahedron sits inside the cube with its 6 vertices centered on the 6 cube faces. Notice that faces and vertices swap counts between the cube (6, 8) and octahedron (8, 6), while both keep 12 edges.',
    },
    {
      id: 'face-vertices',
      name: 'Face-center vertices',
      hint: '6 shared pts',
      meshes: ['FaceVertex'],
      anchor: [-0.85, 1.02, 0.08],
      facts: [
        {label: 'Count', value: '6 points'},
        {label: 'Role in cube', value: 'face centers'},
        {label: 'Role in octahedron', value: 'vertices'},
      ],
      notes:
        'Each red sphere marks the center of one square face of the cube, which is simultaneously a vertex of the inscribed octahedron. Connecting neighboring face centers along shared cube edges builds the dual edges.',
    },
    {
      id: 'dual-links',
      name: 'Dual connection rays',
      hint: '8 radial rays',
      meshes: ['DualLink'],
      anchor: [0.05, 0.88, 0.88],
      facts: [
        {label: 'Count', value: '8 rays'},
        {label: 'Connects', value: 'octahedron face ↔ cube vertex'},
      ],
      notes:
        'Each radial green ray links an equilateral triangle face center of the octahedron straight outward to the matching corner vertex of the cube. This demonstrates the reverse duality: the dual of an octahedron is a cube.',
    },
    {
      id: 'tetrahedron',
      name: 'Reference tetrahedron',
      hint: 'self-dual',
      meshes: ['Tetrahedron'],
      anchor: [1.55, 0.72, 0.42],
      facts: [
        {label: 'Schläfli symbol', value: '{3, 3}'},
        {label: 'Faces / Vertices', value: '4 triangles / 4 vertices'},
        {label: 'Edges', value: '6'},
      ],
      notes:
        'The regular tetrahedron is the simplest Platonic solid and is self-dual: connecting the centers of its 4 triangular faces produces another smaller tetrahedron. Among the five Platonic solids, {3,3} is the only one that is its own dual.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the points that act simultaneously as cube face centers and octahedron vertices.',
      answer: 'face-vertices',
      explain: 'The six red spheres sit at the center of each square cube face and serve as the six vertices of the dual octahedron.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the Platonic solid that is its own dual.',
      answer: 'tetrahedron',
      explain: 'The green tetrahedron has 4 faces and 4 vertices, so swapping faces and vertices yields another tetrahedron.',
    },
    {
      kind: 'choice',
      prompt: 'If a Platonic solid has F faces, V vertices, and E edges, what are the counts for its dual?',
      options: [
        'V faces, F vertices, E edges',
        'F faces, V vertices, 2E edges',
        'E faces, V vertices, F edges',
        '2F faces, V vertices, E edges',
      ],
      answer: 0,
      explain: 'Duality swaps faces and vertices while leaving the number of edges unchanged, preserving Euler’s formula V − E + F = 2.',
    },
    {
      kind: 'choice',
      prompt: 'Which two Platonic solids form the third dual pair alongside cube–octahedron and tetrahedron–tetrahedron?',
      options: [
        'Cube and tetrahedron',
        'Dodecahedron and icosahedron',
        'Octahedron and icosahedron',
        'Dodecahedron and cube',
      ],
      answer: 1,
      explain: 'The dodecahedron (12 faces, 20 vertices) and icosahedron (20 faces, 12 vertices) are duals of each other.',
    },
    {
      kind: 'type',
      prompt: 'How do you geometrically construct the dual of any regular polyhedron?',
      answer: 'Place a new vertex at the center of each face and connect vertices whose original faces share an edge.',
      explain: 'Each face center becomes a dual vertex, and each shared edge creates a dual edge between adjacent face centers.',
    },
  ],
};
