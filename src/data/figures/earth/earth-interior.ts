import type {Figure} from '../../types';

// Units: schematic scaled radii (Earth mean radius = 6,371 km ≈ 1.85 units;
// crust and atmosphere exaggerated for cutaway visibility).
// Key textbook values: inner core r ≈ 1,220 km (solid Fe–Ni, ~5,000–6,000 °C),
// outer core 2,890–5,150 km (liquid Fe–Ni), mantle 35–2,890 km (~84% volume),
// crust 5–10 km oceanic / 30–70 km continental, atmosphere ~100 km Kármán line.
const script = String.raw`
function shell(name, r, color, offset, phiLen, opt) {
  const g = new THREE.SphereGeometry(r, 40, 28, Math.PI, phiLen);
  g.translate(-offset[0], -offset[1], -offset[2]);
  const mat = opt && opt.material ? opt.material : material(color, Object.assign({ side: THREE.DoubleSide }, opt || {}));
  return addMesh(name, g, mat, offset);
}

const inner = new THREE.SphereGeometry(0.44, 36, 24);
inner.translate(-0.32, -0.14, -0.32);
addMesh('InnerCore', inner, material(0xf4d35e, { roughness: 0.35 }), [0.32, 0.14, 0.32]);

shell('OuterCore', 0.88, 0xf08c2e, [0.16, 0.07, 0.16], 1.32 * Math.PI);
shell('Mantle_lower', 1.34, 0xd9534f, [0, 0, 0], 1.42 * Math.PI);
shell('Mantle_upper', 1.66, 0xc96b4b, [0, 0, 0], 1.50 * Math.PI);
shell('Crust', 1.82, 0x5f6a66, [-0.16, -0.07, -0.16], 1.58 * Math.PI);
shell('Atmosphere', 2.04, 0x4d88e5, [-0.32, -0.14, -0.32], 1.66 * Math.PI, {
  material: material(0x6fa8f5, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
});
`;

export const earthInterior: Figure = {
  id: 'earth-interior',
  number: 27,
  title: 'Earth’s interior',
  subject: 'Earth science',
  caption: 'Earth’s interior · concentric layers · cutaway',
  verified: true,
  script,
  cameraOrbit: '28deg 18deg auto',
  layers: [
    {label: 'Core', meshes: ['InnerCore', 'OuterCore']},
    {label: 'Mantle & crust', meshes: ['Mantle', 'Crust']},
    {label: 'Atmosphere', meshes: ['Atmosphere']},
  ],
  parts: [
    {
      id: 'inner-core',
      name: 'Inner core',
      hint: 'solid Fe–Ni',
      meshes: ['InnerCore'],
      anchor: [0.42, -0.16, 0.56],
      facts: [
        {label: 'Radius', value: '≈ 1,220 km'},
        {label: 'State', value: 'solid Fe–Ni alloy'},
        {label: 'Temperature', value: '5,000–6,000 °C'},
        {label: 'Density', value: '≈ 12.8–13.1 g/cm³'},
      ],
      notes:
        'The inner core is a solid sphere of iron–nickel alloy at the center of Earth. Even though temperatures rival the surface of the Sun, immense overlying pressure (~330–360 GPa) forces iron atoms into a solid crystalline lattice.',
    },
    {
      id: 'outer-core',
      name: 'Outer core',
      hint: 'liquid Fe–Ni',
      meshes: ['OuterCore'],
      anchor: [0.88, 0.42, 0.58],
      facts: [
        {label: 'Depth', value: '2,890–5,150 km'},
        {label: 'State', value: 'liquid Fe–Ni'},
        {label: 'Seismic waves', value: 'blocks S-waves'},
      ],
      notes:
        'The outer core is a convecting ocean of liquid iron and nickel surrounding the inner core. Vigorous convection combined with Earth’s rotation drives the geodynamo that generates our planet’s magnetic field. Seismic shear (S) waves cannot travel through this liquid layer.',
    },
    {
      id: 'mantle',
      name: 'Mantle',
      hint: '~2,855 km',
      meshes: ['Mantle'],
      anchor: [1.28, 1.02, 0.72],
      facts: [
        {label: 'Depth', value: '35–2,890 km'},
        {label: 'Volume share', value: '≈ 84% of Earth'},
        {label: 'Composition', value: 'silicate rock'},
      ],
      notes:
        'The mantle is a thick shell of solid magnesium- and iron-rich silicate rock (peridotite above, bridgmanite below) making up about 84% of Earth’s volume. Over millions of years, solid-state convection in the mantle moves heat outward and drives plate tectonics.',
    },
    {
      id: 'crust',
      name: 'Crust',
      hint: '5–70 km',
      meshes: ['Crust'],
      anchor: [-0.95, 1.18, 0.95],
      facts: [
        {label: 'Oceanic', value: '5–10 km (basalt)'},
        {label: 'Continental', value: '30–70 km (granite)'},
        {label: 'Volume share', value: '< 1% of Earth'},
      ],
      notes:
        'The crust is Earth’s thin, brittle outermost rock shell, separated from the mantle by the Mohorovičić discontinuity (Moho). Dense oceanic crust (~3.0 g/cm³) underlies the ocean basins, while thicker, buoyant continental crust (~2.7 g/cm³) forms the continents.',
    },
    {
      id: 'atmosphere',
      name: 'Atmosphere',
      hint: 'gas envelope',
      meshes: ['Atmosphere'],
      anchor: [-1.42, 1.42, 0.35],
      facts: [
        {label: 'Composition', value: '78% N₂, 21% O₂'},
        {label: 'Kármán line', value: '100 km'},
        {label: 'Surface pressure', value: '101.3 kPa'},
      ],
      notes:
        'Earth’s atmosphere is a thin envelope of gases held by gravity above the crust. Roughly 99% of its mass lies within the lowest 32 km, yet it shields the surface from solar ultraviolet radiation, moderates temperature, and sustains weather.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the liquid layer that generates Earth’s magnetic field through convection.',
      answer: 'outer-core',
      explain: 'The liquid iron–nickel outer core convects as heat escapes from below, sustaining the geodynamo.',
    },
    {
      kind: 'choice',
      prompt: 'Which layer makes up roughly 84% of Earth’s total volume?',
      options: ['Crust', 'Outer core', 'Mantle', 'Inner core'],
      answer: 2,
      explain: 'The silicate mantle spans ~2,855 km in thickness and accounts for about 84% of Earth’s volume.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the thin, rigid rocky shell that is ~5–10 km thick beneath oceans and ~30–70 km thick under continents.',
      answer: 'crust',
      explain: 'The crust is Earth’s outermost rocky layer, thin and basaltic under oceans and thicker and granitic under continents.',
    },
    {
      kind: 'choice',
      prompt: 'How did seismologists prove the outer core is liquid?',
      options: [
        'P-waves speed up infinitely there',
        'S-waves cannot propagate through it',
        'Earthquakes originate inside it',
        'Surface waves bounce off the crust',
      ],
      answer: 1,
      explain: 'Shear (S) waves require a rigid medium and vanish when entering the liquid outer core, creating an S-wave shadow zone.',
    },
    {
      kind: 'type',
      prompt: 'Why is the inner core solid even though it is hotter than the liquid outer core?',
      answer: 'Immense overlying pressure at Earth’s center raises the melting point of iron above the local temperature, keeping it solid.',
      explain: 'Pressure increases with depth faster than temperature, pushing the melting point of iron–nickel above ~6,000 °C.',
    },
  ],
};
