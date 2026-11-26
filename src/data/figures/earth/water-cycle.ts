import type {Figure} from '../../types';

// Units: schematic landscape block (4.3 units wide).
// Key textbook values: oceans hold ~96.5% of global water; freshwater is ~2.5%
// (of which ~30% is groundwater and ~69% is glaciers/ice); mean atmospheric vapor
// residence time ~9 days; solar radiation drives ~86% of evaporation from oceans.
const script = String.raw`
box('Ocean', [-1.22, -0.35, 0], [1.94, 0.56, 1.5], 0x3b6fd9);

box('Terrain_land', [0.88, -0.22, 0], [2.26, 0.82, 1.5], 0x4fae5c);
box('Terrain_hill', [1.38, 0.28, 0], [1.22, 0.42, 1.48], 0x6b8e5a);
addMesh('Terrain_peak', new THREE.ConeGeometry(0.68, 1.05, 6), material(0x7a8581), [1.55, 0.86, 0]);
addMesh('Terrain_snow', new THREE.ConeGeometry(0.25, 0.38, 6), material(0xf4f5f4), [1.55, 1.2, 0]);

[-1.7, -1.22, -0.74].forEach((x, i) => {
  arrow('Evaporation_' + (i + 1), [x, 0.02, 0], [x, 1.04, 0], 0xf08c2e, 0.032);
});

const cloudParts = [
  [-1.12, 1.32, 0, 0.24], [-0.85, 1.38, 0.06, 0.30], [-0.58, 1.31, -0.05, 0.22],
  [0.58, 1.40, 0, 0.26], [0.88, 1.48, 0.06, 0.34], [1.18, 1.38, -0.05, 0.24],
];
cloudParts.forEach(([x, y, z, r], i) => {
  sphere('Clouds_' + (i + 1), [x, y, z], r, i % 2 === 0 ? 0xf4f5f4 : 0xd8ddd9);
});
arrow('Clouds_wind', [-0.24, 1.36, 0], [0.26, 1.42, 0], 0x8e9894, 0.026);

for (let i = 0; i < 6; i++) {
  const x = 0.52 + (i % 3) * 0.24;
  const z = i < 3 ? 0.18 : -0.18;
  cylinder('Precipitation_' + (i + 1), [x, 1.18, z], [x - 0.08, 0.52, z], 0.022, 0x4d88e5);
}

const riverPts = [[1.2, 0.50, 0.22], [0.82, 0.30, 0.32], [0.32, 0.20, 0.14], [-0.26, -0.04, 0.1]];
const river = tube('Runoff', riverPts, 0.055, 0x3b6fd9);
river.geometry.translate(-0.52, -0.24, -0.2);
river.position.set(0.52, 0.24, 0.2);

box('Aquifer', [0.88, -0.79, 0], [2.26, 0.32, 1.52], 0x264b96);
arrow('Aquifer_infil1', [0.45, -0.02, 0.78], [0.45, -0.62, 0.78], 0x4d88e5, 0.024);
arrow('Aquifer_infil2', [1.25, -0.02, 0.78], [1.25, -0.62, 0.78], 0x4d88e5, 0.024);
`;

export const waterCycle: Figure = {
  id: 'water-cycle',
  number: 34,
  title: 'Hydrologic water cycle',
  subject: 'Earth science',
  caption: 'Evaporation · condensation · precipitation · runoff',
  verified: true,
  script,
  cameraOrbit: '22deg 16deg auto',
  layers: [
    {label: 'Atmospheric flux', meshes: ['Evaporation', 'Clouds', 'Precipitation']},
    {label: 'Surface water & ocean', meshes: ['Ocean', 'Runoff']},
    {label: 'Land & groundwater', meshes: ['Terrain', 'Aquifer']},
  ],
  parts: [
    {
      id: 'ocean',
      name: 'Ocean basin',
      hint: '96.5% water',
      meshes: ['Ocean'],
      anchor: [-1.35, -0.35, 0.78],
      facts: [
        {label: 'Share of water', value: '≈ 96.5% of total'},
        {label: 'Volume', value: '≈ 1.338 × 10⁹ km³'},
        {label: 'Salinity', value: '≈ 35 g/kg average'},
      ],
      notes:
        'The world ocean is Earth’s largest water reservoir, holding ~96.5% of all water on the planet. Because evaporation leaves dissolved salts behind, ocean evaporation supplies pure freshwater vapor to the atmosphere.',
    },
    {
      id: 'evaporation',
      name: 'Evaporation',
      hint: 'solar powered',
      meshes: ['Evaporation'],
      anchor: [-1.22, 0.56, 0.14],
      facts: [
        {label: 'Energy source', value: 'solar radiation'},
        {label: 'Ocean share', value: '≈ 86% of evaporation'},
        {label: 'Vapor residence', value: '≈ 9 days average'},
      ],
      notes:
        'Solar radiation warms surface water, giving molecules enough kinetic energy to escape as invisible water vapor—absorbing latent heat in the process. Together with plant transpiration on land, evaporation continuously lifts moisture into the troposphere.',
    },
    {
      id: 'clouds',
      name: 'Condensation & clouds',
      hint: 'dew point',
      meshes: ['Clouds'],
      anchor: [-0.85, 1.56, 0.25],
      facts: [
        {label: 'Trigger', value: 'adiabatic cooling'},
        {label: 'Nuclei', value: 'dust & sea-salt aerosols'},
      ],
      notes:
        'As moist air rises, it expands and cools to its dew-point temperature, causing water vapor to condense onto microscopic aerosol particles into cloud droplets or ice crystals. Winds then advect these clouds from oceans over continents.',
    },
    {
      id: 'precipitation',
      name: 'Precipitation',
      hint: 'rain & snow',
      meshes: ['Precipitation'],
      anchor: [0.82, 0.92, 0.22],
      facts: [
        {label: 'Land flux', value: '≈ 110,000 km³/yr'},
        {label: 'Forms', value: 'rain, snow, sleet, hail'},
      ],
      notes:
        'When cloud droplets collide and coalesce—or ice crystals grow—until updrafts can no longer suspend them, gravity pulls them down as precipitation. Over land, mountains force moist air upward, amplifying rainfall and snowfall on windward slopes.',
    },
    {
      id: 'runoff',
      name: 'Surface runoff',
      hint: 'rivers',
      meshes: ['Runoff'],
      anchor: [0.46, 0.24, 0.34],
      facts: [
        {label: 'Global runoff', value: '≈ 45,000 km³/yr'},
        {label: 'Work done', value: 'erosion & sediment'},
      ],
      notes:
        'Water that cannot immediately soak into soil flows downhill under gravity through streams and rivers back to the ocean. Surface runoff sculpts valleys and delivers dissolved minerals and sediment to coastal waters.',
    },
    {
      id: 'aquifer',
      name: 'Groundwater aquifer',
      hint: '~30% fresh',
      meshes: ['Aquifer'],
      anchor: [0.88, -0.78, 0.8],
      facts: [
        {label: 'Freshwater share', value: '≈ 30.1% of fresh'},
        {label: 'Residence time', value: 'years to millennia'},
      ],
      notes:
        'Some precipitation infiltrates soil and porous rock, percolating downward to saturate permeable underground layers called aquifers. Aquifers hold roughly 30% of Earth’s freshwater and slowly discharge into springs, rivers, and coastal oceans.',
    },
    {
      id: 'terrain',
      name: 'Land & mountain',
      hint: 'orographic',
      meshes: ['Terrain'],
      anchor: [1.55, 0.98, 0.42],
      facts: [
        {label: 'Ice & snow', value: '≈ 68.7% of freshwater'},
        {label: 'Lift effect', value: 'orographic cooling'},
      ],
      notes:
        'Topography shapes where freshwater falls and how quickly it returns to the sea. High peaks trigger orographic condensation and store frozen precipitation in snowpack and glaciers, releasing meltwater gradually during warmer months.',
    },
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the underground porous rock layer that stores infiltrated freshwater.',
      answer: 'aquifer',
      explain: 'Permeable rocks and sediments in an aquifer store about 30% of Earth’s freshwater.',
    },
    {
      kind: 'choice',
      prompt: 'Roughly what percentage of all water on Earth is stored in the oceans?',
      options: ['~50%', '~71%', '~96.5%', '~99.9%'],
      answer: 2,
      explain: 'Oceans hold about 96.5% of Earth’s water; only ~2.5% is freshwater, mostly locked in ice and groundwater.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the upward solar-driven phase change that lifts water vapor from the ocean.',
      answer: 'evaporation',
      explain: 'Solar energy drives evaporation, supplying ~86% of global atmospheric moisture from ocean surfaces.',
    },
    {
      kind: 'choice',
      prompt: 'What causes rising moist air to condense into clouds?',
      options: [
        'It warms up by compression',
        'It expands and cools to its dew point',
        'Gravity turns vapor directly into ice',
        'It loses oxygen at altitude',
      ],
      answer: 1,
      explain: 'Rising air encounters lower pressure, expands, and cools adiabatically until relative humidity reaches 100% and condensation begins.',
    },
    {
      kind: 'type',
      prompt: 'How do mountain ranges increase precipitation on their windward slopes?',
      answer: 'Moist air forced upward over the mountain expands and cools, causing water vapor to condense into clouds and fall as rain or snow.',
      explain: 'Orographic uplift cools air to its dew point on the windward side, leaving a drier rain shadow on the leeward side.',
    },
  ],
};
