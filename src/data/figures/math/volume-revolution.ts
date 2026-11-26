import type {Figure} from '../../types';

// Units: x ∈ [-1.1, +1.1] (representing math interval [0.4, 2.4] shifted by -1.4).
// Outer radius R(x) = 0.45 + 0.45 sqrt(x + 1.4), inner radius r(x) = 0.18 + 0.16 (x + 1.4).
// Washer volume V = π ∫ [R(x)² - r(x)²] dx ≈ ∑ π [R(xᵢ)² - r(xᵢ)²] Δx, with Δx = 0.2.
const script = String.raw`
const R_outer = (xw) => 0.45 + 0.45 * Math.sqrt(xw + 1.4);
const r_inner = (xw) => 0.18 + 0.16 * (xw + 1.4);

function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

// Axis of revolution (along X)
arrow('RevAxis', [-1.45, 0, 0], [1.55, 0, 0], 0x101614, 0.022);

// Generating curves y = R(x) and y = r(x) in the XY plane
const outerPts = [], innerPts = [];
for (let i = 0; i <= 40; i++) {
  const xw = -1.0 + (2.0 * i) / 40;
  outerPts.push([xw, R_outer(xw), 0]);
  innerPts.push([xw, r_inner(xw), 0]);
}
centeredTube('GeneratingCurve_outer', outerPts, 0.032, 0x3b6fd9);
centeredTube('GeneratingCurve_inner', innerPts, 0.026, 0x46514d);

// Stacked washer discs (10 slices of width Δx = 0.20 along [-1.0, +1.0])
const N = 10, dx = 2.0 / N, hiIdx = 5;
const xAxis = [1, 0, 0];

for (let i = 0; i < N; i++) {
  const xw = -1.0 + (i + 0.5) * dx;
  const Ro = R_outer(xw);
  const ri = r_inner(xw);
  if (i === hiIdx) {
    const ho = addMesh(
      'HighlightSlice_outer',
      new THREE.CylinderGeometry(Ro, Ro, dx * 0.92, 44),
      translucent(0xf08c2e, 0.72),
      [xw, 0, 0],
    );
    __orient(ho, __UP, xAxis);
    const hi = addMesh(
      'HighlightSlice_inner',
      new THREE.CylinderGeometry(ri, ri, dx * 0.94, 32),
      material(0x3d4643, { roughness: 0.5 }),
      [xw, 0, 0],
    );
    __orient(hi, __UP, xAxis);
  } else {
    const mo = addMesh(
      'WasherOuter_' + (i + 1),
      new THREE.CylinderGeometry(Ro, Ro, dx * 0.88, 40),
      translucent(0x3b6fd9, 0.26),
      [xw, 0, 0],
    );
    __orient(mo, __UP, xAxis);
    const mi = addMesh(
      'WasherInner_' + (i + 1),
      new THREE.CylinderGeometry(ri, ri, dx * 0.9, 32),
      translucent(0x46514d, 0.52),
      [xw, 0, 0],
    );
    __orient(mi, __UP, xAxis);
  }
}

// Sample radius arrow R(xᵢ) on the highlighted slice (xw = 0.1)
const xSample = -1.0 + (hiIdx + 0.5) * dx;
arrow('SampleRadius', [xSample, 0, 0], [xSample, R_outer(xSample), 0], 0xd9534f, 0.026);
`;

export const volumeRevolution: Figure = {
  id: 'volume-revolution',
  number: 54,
  title: 'Volume of revolution',
  subject: 'Math',
  caption: 'Washer method · stacked Δx slices',
  verified: true,
  cameraOrbit: '24deg 16deg auto',
  script,
  layers: [
    {label: 'Axis & generating curves', meshes: ['RevAxis', 'GeneratingCurve']},
    {label: 'Washer stack', meshes: ['WasherOuter', 'WasherInner']},
    {label: 'Representative Δx slice', meshes: ['HighlightSlice', 'SampleRadius']},
  ],
  parts: [
    {
      id: 'rev-axis',
      name: 'Axis of revolution',
      hint: 'x-axis',
      meshes: ['RevAxis'],
      anchor: [1.45, 0.12, 0.06],
      facts: [
        {label: 'Line', value: 'y = 0 (x-axis)'},
        {label: 'Symmetry', value: 'axial (360° sweep)'},
      ],
      notes:
        'Revolving a 2D planar region 360° around this axis sweeps out a 3D solid with circular cross-sections. Each slice perpendicular to the axis is centered directly on it.',
    },
    {
      id: 'generating-curve',
      name: 'Generating curves',
      hint: 'R(x) & r(x)',
      meshes: ['GeneratingCurve'],
      anchor: [-0.45, 1.05, 0.05],
      facts: [
        {label: 'Outer curve', value: 'R(x) = 0.45 + 0.45√x'},
        {label: 'Inner curve', value: 'r(x) = 0.18 + 0.16x'},
        {label: 'Domain', value: '0.4 ≤ x ≤ 2.4'},
      ],
      notes:
        'The region bounded between the upper outer curve R(x) and the lower inner curve r(x) defines the profile of the hollow solid. Rotating the gap between them creates a cavity inside the outer shell.',
    },
    {
      id: 'outer-washers',
      name: 'Outer disc stack',
      hint: 'radius R(x)',
      meshes: ['WasherOuter'],
      anchor: [-0.82, -0.78, 0.42],
      facts: [
        {label: 'Outer area', value: 'π R(x)²'},
        {label: 'Slices', value: '10 subintervals (Δx = 0.2)'},
      ],
      notes:
        'Subdividing the interval along the axis approximates the outer solid as a stack of thin circular cylinders of radius R(xᵢ) and thickness Δx. As Δx → 0, the Riemann sum converges to the exact integral.',
    },
    {
      id: 'inner-core',
      name: 'Inner cavity stack',
      hint: 'radius r(x)',
      meshes: ['WasherInner'],
      anchor: [0.82, -0.45, 0.42],
      facts: [
        {label: 'Hole area', value: 'π r(x)²'},
        {label: 'Subtracted', value: 'π [R(x)² − r(x)²]'},
      ],
      notes:
        'Because the inner curve r(x) sits above the axis of revolution, a cylindrical hole is carved out of each disc. Subtracting π r(x)² from π R(x)² leaves the cross-sectional area of a washer.',
    },
    {
      id: 'highlight-slice',
      name: 'Representative washer Δx',
      hint: 'width Δx',
      meshes: ['HighlightSlice'],
      anchor: [0.1, 1.16, 0.35],
      facts: [
        {label: 'Slice volume', value: 'π [R(xᵢ)² − r(xᵢ)²] Δx'},
        {label: 'Integral', value: '∫ π [R(x)² − r(x)²] dx'},
      ],
      notes:
        'This highlighted washer represents one typical Riemann term of width Δx. Notice the washer area is π(R² − r²), which is NOT equal to π(R − r)².',
    },
    {
      id: 'sample-radius',
      name: 'Outer radius arrow',
      hint: 'R(xᵢ)',
      meshes: ['SampleRadius'],
      anchor: [0.12, 0.56, 0.16],
      facts: [
        {label: 'Measured from', value: 'axis to R(xᵢ)'},
        {label: 'Units', value: 'perpendicular to axis'},
      ],
      notes:
        'The red radius vector extends perpendicular to the axis of revolution straight out to the outer generating curve at xᵢ. Both outer radius R and inner radius r are measured perpendicular to the rotation axis.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the highlighted slice representing a single term π[R(xᵢ)² − r(xᵢ)²] Δx in the Riemann sum.',
      answer: 'highlight-slice',
      explain: 'The orange disc highlights one representative washer slice of thickness Δx along the axis of revolution.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the two boundary curves whose gap sweeps out the hollow wall of the solid.',
      answer: 'generating-curve',
      explain: 'Revolving the region between the outer curve R(x) and inner curve r(x) produces the outer shell and inner bore.',
    },
    {
      kind: 'choice',
      prompt: 'Which integral gives the volume of a solid formed by revolving the region between R(x) ≥ r(x) ≥ 0 around the x-axis?',
      options: [
        'π ∫ [R(x) − r(x)]² dx',
        'π ∫ [R(x)² − r(x)²] dx',
        '2π ∫ [R(x) − r(x)] dx',
        '∫ [R(x)² − r(x)²] dx',
      ],
      answer: 1,
      explain: 'Each washer has outer disc area πR² minus inner hole area πr², giving cross-sectional area π(R² − r²).',
    },
    {
      kind: 'choice',
      prompt: 'What happens to the washer formula when the inner curve touches the axis of revolution (r(x) = 0)?',
      options: [
        'It becomes the disc method: π ∫ R(x)² dx',
        'The volume drops to zero',
        'It switches to cylindrical shells',
        'The integral diverges',
      ],
      answer: 0,
      explain: 'When r(x) = 0 there is no inner cavity, so the washer reduces to a solid disc of area πR(x)².',
    },
    {
      kind: 'type',
      prompt: 'Why is π(R − r)² wrong for the area of a washer cross-section?',
      answer: 'Because you must subtract the inner circle area πr² from the outer circle area πR², and R² − r² differs from (R − r)² by 2r(R − r).',
      explain: 'π(R − r)² computes a small disc of radius (R − r) rather than an outer disc of radius R with a hole of radius r removed.',
    },
  ],
};
