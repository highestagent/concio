import type {Figure} from '../../types';

// Units: dimensionless cone with half-height H = 1.8, base radius R = 1.2 (slope k = R/H = 2/3).
// Conic equations lie exactly on x^2 + z^2 = k^2 y^2 for circle (e=0), ellipse (e<1), parabola (e=1), hyperbola (e>1).
const script = String.raw`
const H = 1.8, R = 1.2, k = R / H;
const coneMat = translucent(0x9aa3a0, 0.16);
coneMat.side = THREE.DoubleSide;

// Double nappe cone: tip-to-tip at [0, 0, 0]
const upper = addMesh('Cone_upper', new THREE.ConeGeometry(R, H, 48, 1, true), coneMat, [0, H / 2, 0]);
__orient(upper, __UP, [0, -1, 0]);
addMesh('Cone_lower', new THREE.ConeGeometry(R, H, 48, 1, true), coneMat, [0, -H / 2, 0]);

// Helper to build a tube centered at its centroid so "Separate parts" spreads slices cleanly
function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

// 1. Circle slice: horizontal plane y = 1.42
const yCircle = 1.42;
ring('CircleSlice', [0, yCircle, 0], k * yCircle, [0, 1, 0], 0.032, 0x3b6fd9);

// 2. Ellipse slice: tilted plane y = ye + m*x (|m| < 1/k = 1.5)
const ye = 0.72, m = 0.42;
const A = 1 - k * k * m * m;
const x0 = (k * k * m * ye) / A, a = (k * ye) / A, b = (k * ye) / Math.sqrt(A);
const ellipsePts = [];
for (let i = 0; i <= 64; i++) {
  const t = (i / 64) * Math.PI * 2;
  const x = x0 + a * Math.cos(t);
  ellipsePts.push([x, ye + m * x, b * Math.sin(t)]);
}
centeredTube('EllipseSlice', ellipsePts, 0.032, 0x4fae5c);

// Tilted slicing plane passing through the ellipse
disc('SlicingPlane', [x0, ye + m * x0, 0], 1.15, [-m, 1, 0], 0x4fae5c, 0.16);

// 3. Parabola slice: plane parallel to generator y = x/k - c on lower nappe (y < 0)
const c = 0.55;
const zMaxP = 0.86;
const paraPts = [];
for (let i = 0; i <= 48; i++) {
  const z = -zMaxP + (2 * zMaxP * i) / 48;
  const x = (k * c) / 2 - (z * z) / (2 * k * c);
  const y = x / k - c;
  paraPts.push([x, y, z]);
}
centeredTube('ParabolaSlice', paraPts, 0.032, 0xf08c2e);

// 4. Hyperbola branches: vertical plane x = xh intersecting both nappes
const xh = 0.68;
const zMaxH = Math.sqrt(R * R - xh * xh) * 0.96;
const hypUpper = [], hypLower = [];
for (let i = 0; i <= 40; i++) {
  const z = -zMaxH + (2 * zMaxH * i) / 40;
  const y = Math.sqrt(xh * xh + z * z) / k;
  hypUpper.push([xh, y, z]);
  hypLower.push([xh, -y, z]);
}
centeredTube('Hyperbola_upper', hypUpper, 0.032, 0xd9534f);
centeredTube('Hyperbola_lower', hypLower, 0.032, 0xd9534f);
`;

export const conicSections: Figure = {
  id: 'conic-sections',
  number: 48,
  title: 'Conic sections',
  subject: 'Math',
  caption: 'Double cone · four conic slices',
  verified: true,
  cameraOrbit: '24deg 14deg auto',
  script,
  layers: [
    {label: 'Double cone', meshes: ['Cone']},
    {label: 'Closed conics (e < 1)', meshes: ['CircleSlice', 'EllipseSlice', 'SlicingPlane']},
    {label: 'Open conics (e ≥ 1)', meshes: ['ParabolaSlice', 'Hyperbola']},
  ],
  parts: [
    {
      id: 'double-cone',
      name: 'Double nappe cone',
      hint: 'two nappes',
      meshes: ['Cone'],
      anchor: [-0.95, 1.35, 0.25],
      facts: [
        {label: 'Equation', value: 'x² + z² = k² y²'},
        {label: 'Vertex', value: 'origin (0, 0, 0)'},
        {label: 'Half-angle α', value: 'arctan(2/3) ≈ 33.7°'},
      ],
      notes:
        'Two identical circular cones meet tip-to-tip at a shared vertex along a central axis. Including both nappes is essential so that steep planes cut out both branches of a hyperbola.',
    },
    {
      id: 'circle',
      name: 'Circle',
      hint: 'e = 0',
      meshes: ['CircleSlice'],
      anchor: [-0.92, 1.48, 0.25],
      facts: [
        {label: 'Eccentricity e', value: '0'},
        {label: 'Plane tilt β', value: '90° to axis'},
        {label: 'Standard form', value: 'x² + z² = r²'},
      ],
      notes:
        'A plane perpendicular to the cone axis cuts a single nappe in a circle. The circle is the degenerate-eccentricity limit (e = 0) of an ellipse where both foci coincide at the center.',
    },
    {
      id: 'ellipse',
      name: 'Ellipse',
      hint: '0 < e < 1',
      meshes: ['EllipseSlice'],
      anchor: [-0.46, 0.62, 0.56],
      facts: [
        {label: 'Eccentricity e', value: '0 < e < 1'},
        {label: 'Plane tilt', value: 'gentler than cone side'},
        {label: 'Standard form', value: 'x²/a² + z²/b² = 1'},
      ],
      notes:
        'Tilting the cutting plane more gently than the cone slant angle intersects one nappe in a closed oval, an ellipse. Every point on it keeps a constant sum of distances to its two foci.',
    },
    {
      id: 'parabola',
      name: 'Parabola',
      hint: 'e = 1',
      meshes: ['ParabolaSlice'],
      anchor: [-0.95, -1.25, 0.3],
      facts: [
        {label: 'Eccentricity e', value: '1'},
        {label: 'Plane tilt', value: 'parallel to generator'},
        {label: 'Branches', value: '1 unbounded'},
      ],
      notes:
        'When the cutting plane is exactly parallel to a straight generator line on the cone surface, the closed curve opens to infinity. Every point on the parabola is equidistant from its focus and directrix.',
    },
    {
      id: 'hyperbola',
      name: 'Hyperbola',
      hint: 'e > 1',
      meshes: ['Hyperbola'],
      anchor: [0.88, -1.3, 0.62],
      facts: [
        {label: 'Eccentricity e', value: 'e > 1'},
        {label: 'Plane tilt', value: 'steeper than generator'},
        {label: 'Branches', value: '2 symmetric'},
      ],
      notes:
        'A plane steeper than the cone generator—such as a vertical slice—cuts through both the upper and lower nappes. That produces the two symmetric branches of a hyperbola with fixed difference of focal distances.',
    },
    {
      id: 'slicing-plane',
      name: 'Slicing plane',
      hint: 'tilted cut',
      meshes: ['SlicingPlane'],
      anchor: [1.05, 1.05, 0.3],
      facts: [
        {label: 'Condition', value: 'misses vertex'},
        {label: 'Eccentricity rule', value: 'e = cos φ / cos α'},
      ],
      notes:
        'The angle between the slicing plane and the cone axis determines which conic section appears. Passing the plane directly through the vertex yields degenerate conics: a point, a line, or two crossing lines.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the two-branched curve formed by slicing both nappes at once.',
      answer: 'hyperbola',
      explain: 'The red hyperbola has upper and lower branches because its vertical slicing plane intersects both nappes of the double cone.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the open single-branch curve cut parallel to a slant line of the cone.',
      answer: 'parabola',
      explain: 'The orange parabola sits on the lower nappe where the cutting plane runs parallel to a cone generator.',
    },
    {
      kind: 'choice',
      prompt: 'Which eccentricity value characterizes a parabola?',
      options: ['e = 0', '0 < e < 1', 'e = 1', 'e > 1'],
      answer: 2,
      explain: 'A parabola sits right at the boundary eccentricity e = 1 between closed ellipses (e < 1) and two-branched hyperbolas (e > 1).',
    },
    {
      kind: 'choice',
      prompt: 'What degenerate figure appears if a plane parallel to the cone generator passes right through the vertex?',
      options: ['A circle', 'A single straight line', 'Two intersecting lines', 'A single point'],
      answer: 1,
      explain: 'Moving a parabolic slicing plane to pass through the vertex makes it tangent to the cone along a single generator line.',
    },
    {
      kind: 'type',
      prompt: 'How must a cutting plane be tilted relative to the cone slope to produce an ellipse instead of a parabola?',
      answer: 'The plane must be tilted less steeply than the side of the cone so that it cuts completely across one nappe without becoming parallel to a generator.',
      explain: 'To close into an ellipse, the plane cannot match or exceed the cone slant angle—it must cross every generator on one nappe.',
    },
  ],
};
