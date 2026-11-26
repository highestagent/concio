import type {Figure} from '../../types';

// Units: 2D isotropic Gaussian bell y = y0 + A exp(-(x^2 + z^2) / (2 σ^2)).
// Parameters: σ = 0.72, A = 1.65, base plane y0 = -0.65 (peak at y = +1.00).
// 1σ inflection contour at r = σ (height 0.6065 A above base); 2σ contour at r = 2σ (height 0.1353 A above base).
const script = String.raw`
const sigma = 0.72, A = 1.65, y0 = -0.65;
const gauss = (r) => y0 + A * Math.exp(-(r * r) / (2 * sigma * sigma));

function centeredTube(name, pts, rad, color) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= pts.length; cy /= pts.length; cz /= pts.length;
  const rel = pts.map((p) => [p[0] - cx, p[1] - cy, p[2] - cz]);
  const m = tube(name, rel, rad, color);
  m.position.set(cx, cy, cz);
  return m;
}

// Radial profile curves (10 meridians from r = 0 to r = 3σ)
const meridians = 10, rMax = 2.15;
for (let k = 0; k < meridians; k++) {
  const ang = (k / meridians) * Math.PI * 2;
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const r = (rMax * i) / 28;
    pts.push([r * Math.cos(ang), gauss(r), r * Math.sin(ang)]);
  }
  centeredTube('BellRadial_' + (k + 1), pts, 0.02, 0x3b6fd9);
}

// Angular profile rings at 0.5σ, 1.5σ, 2.5σ (leaving 1σ and 2σ for dedicated contour rings)
[0.5 * sigma, 1.5 * sigma, 2.5 * sigma].forEach((r, idx) => {
  const y = gauss(r);
  const pts = [];
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    pts.push([r * Math.cos(t), y, r * Math.sin(t)]);
  }
  centeredTube('BellRing_' + (idx + 1), pts, 0.016, 0x5f8ae0);
});

// Mean peak at (0, y0 + A, 0)
sphere('MeanPeak', [0, y0 + A, 0], 0.09, 0xd9534f);

// 1σ and 2σ level contours
ring('Sigma1Contour', [0, gauss(sigma), 0], sigma, [0, 1, 0], 0.028, 0xf08c2e);
ring('Sigma2Contour', [0, gauss(2 * sigma), 0], 2 * sigma, [0, 1, 0], 0.028, 0x4fae5c);

// Translucent cross-section slice plane along z = 0 showing the 1D bell profile
box('SlicePlane', [0, y0 + A * 0.52, 0], [4.4, A * 1.12, 0.02], 0x3b6fd9, {
  material: translucent(0x3b6fd9, 0.14),
});

// Base coordinate grid on y = y0
let gIdx = 0;
for (let c = -2.0; c <= 2.01; c += 0.8) {
  cylinder('BaseGrid_x_' + (++gIdx), [-2.1, y0, c], [2.1, y0, c], 0.008, 0xb7bdba);
  cylinder('BaseGrid_z_' + gIdx, [c, y0, -2.1], [c, y0, 2.1], 0.008, 0xb7bdba);
}
`;

export const gaussianBell: Figure = {
  id: 'gaussian-bell',
  number: 53,
  title: '3D Gaussian bell surface',
  subject: 'Math',
  caption: '2D normal surface · 1σ · 2σ contours',
  verified: true,
  cameraOrbit: '28deg 22deg auto',
  script,
  layers: [
    {label: 'Bell surface', meshes: ['BellRadial', 'BellRing']},
    {label: 'σ contours', meshes: ['Sigma1Contour', 'Sigma2Contour']},
    {label: 'Slice & base grid', meshes: ['SlicePlane', 'BaseGrid']},
  ],
  parts: [
    {
      id: 'bell-surface',
      name: 'Gaussian bell surface',
      hint: 'exp(−r²/2σ²)',
      meshes: ['BellRadial', 'BellRing'],
      anchor: [-1.15, 0.25, 0.65],
      facts: [
        {label: '2D PDF', value: '(1 / 2πσ²) exp(−r² / 2σ²)'},
        {label: 'Integral over ℝ²', value: '1 (normalized)'},
        {label: 'Symmetry', value: 'isotropic in (x, y)'},
      ],
      notes:
        'The bivariate normal surface decays exponentially with squared radial distance from the mean. Its smooth bell shape appears across statistics, heat diffusion, and Gaussian filters.',
    },
    {
      id: 'mean-peak',
      name: 'Mean peak (μ)',
      hint: 'height A',
      meshes: ['MeanPeak'],
      anchor: [0.08, 1.12, 0.12],
      facts: [
        {label: 'Peak value', value: 'A = 1 / (2πσ²)'},
        {label: 'Location', value: 'mean μ = (0, 0)'},
        {label: 'Curvature', value: 'concave down (−A/σ²)'},
      ],
      notes:
        'The global maximum sits directly over the mean μ = (0, 0), where the density equals A = 1/(2πσ²). Moving away in any direction lowers the height symmetrically.',
    },
    {
      id: 'one-sigma',
      name: '1σ contour',
      hint: '60.7% height',
      meshes: ['Sigma1Contour'],
      anchor: [0.76, 0.42, 0.35],
      facts: [
        {label: 'Radius', value: 'r = 1σ'},
        {label: 'Relative height', value: 'e⁻¹/² ≈ 60.7% of peak'},
        {label: '2D mass inside', value: '1 − e⁻¹/² ≈ 39.3%'},
      ],
      notes:
        'At radius r = σ the bell height drops to e⁻¹/² ≈ 60.7% of its peak, marking the inflection ring where every radial curve switches from concave down to concave up. Inside this 2D disk lies about 39.3% of the total probability mass.',
    },
    {
      id: 'two-sigma',
      name: '2σ contour',
      hint: '13.5% height',
      meshes: ['Sigma2Contour'],
      anchor: [1.42, -0.35, 0.45],
      facts: [
        {label: 'Radius', value: 'r = 2σ'},
        {label: 'Relative height', value: 'e⁻² ≈ 13.5% of peak'},
        {label: '2D mass inside', value: '1 − e⁻² ≈ 86.5%'},
      ],
      notes:
        'At two standard deviations r = 2σ, the surface height has fallen to e⁻² ≈ 13.5% of the peak. Integrating the 2D Gaussian over this disk captures 86.5% of the probability mass (compared with 95.4% in a 1D interval [−2σ, 2σ]).',
    },
    {
      id: 'slice-plane',
      name: 'Cross-section plane',
      hint: '1D profile',
      meshes: ['SlicePlane'],
      anchor: [-1.85, 0.65, 0.08],
      facts: [
        {label: '1D slice', value: '∝ exp(−x² / 2σ²)'},
        {label: '1D mass ±1σ / ±2σ', value: '68.3% / 95.4%'},
      ],
      notes:
        'Every vertical plane passing through the mean slices the 3D bell in a classic 1D Gaussian curve. Because the 2D Gaussian factors as g(x)g(y), its marginal distributions are also 1D Gaussians.',
    },
    {
      id: 'base-grid',
      name: 'Base coordinate grid',
      hint: 'xy domain',
      meshes: ['BaseGrid'],
      anchor: [1.75, -0.65, 1.75],
      facts: [
        {label: 'Domain', value: 'ℝ² (drawn ±3σ)'},
        {label: 'Asymptote', value: 'f(r) → 0 as r → ∞'},
      ],
      notes:
        'The horizontal base grid represents the (x, y) input plane at probability density zero. The Gaussian surface approaches this plane exponentially fast without ever touching it.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the contour ring located at the radial inflection point where height is e⁻¹/² (60.7%) of the peak.',
      answer: 'one-sigma',
      explain: 'The orange 1σ ring sits at r = σ, where the radial second derivative vanishes and the height is 60.7% of the peak.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the vertical plane that reveals a 1D normal bell curve across the center.',
      answer: 'slice-plane',
      explain: 'The translucent blue slice plane cuts through the mean along z = 0, exposing the 1D Gaussian profile.',
    },
    {
      kind: 'choice',
      prompt: 'Compared to the peak height A, what is the height of the 2D Gaussian surface on the 2σ ring?',
      options: ['e⁻¹/² ≈ 60.7%', 'e⁻¹ ≈ 36.8%', 'e⁻² ≈ 13.5%', 'e⁻⁴ ≈ 1.8%'],
      answer: 2,
      explain: 'Substituting r = 2σ into exp(−r² / 2σ²) gives exp(−4σ² / 2σ²) = e⁻² ≈ 13.5%.',
    },
    {
      kind: 'choice',
      prompt: 'Why is the 2D Gaussian integral ∫∫ exp(−(x²+y²)) dx dy usually evaluated by switching to polar coordinates?',
      options: [
        'It vanishes in Cartesian coordinates',
        'The Jacobian factor r makes r exp(−r²) integrable in elementary closed form',
        'Gaussian bells are discontinuous at the origin',
        'Polar angles remove the exponential entirely',
      ],
      answer: 1,
      explain: 'In polar coordinates dx dy = r dr dθ, and the extra factor of r turns exp(−r²) into an exact derivative of −½ exp(−r²).',
    },
    {
      kind: 'type',
      prompt: 'Why does a 2D circle of radius 1σ contain only 39.3% of the 2D Gaussian mass, whereas [−1σ, 1σ] contains 68.3% in 1D?',
      answer: 'Because in 2D the area element 2πr dr grows linearly with r, shifting more probability weight outward into the annulus beyond r = 1σ.',
      explain: 'In 2D, integrating over two independent directions multiplies the tail spread, giving Rayleigh radial mass 1 − e⁻¹/² ≈ 39.3% inside r ≤ σ.',
    },
  ],
};
