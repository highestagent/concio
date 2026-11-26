import type {Figure} from '../../types';

// Units: schematic micrometers (1 unit ≈ 0.5 um; oxide thickness exaggerated for visibility).
// Planar n-channel enhancement MOSFET (NMOS) biased above threshold (V_GS > V_th).
const script = String.raw`
// p-type silicon wafer substrate.
box('Substrate', [0, -0.58, 0], [3.6, 1.04, 2.0], 0x7b8694, { roughness: 0.65 });

// Heavily doped n+ Source (-X) and Drain (+X) diffusion wells.
box('SourceWell', [-1.18, -0.22, 0], [0.96, 0.36, 2.02], 0x3b6fd9, { roughness: 0.45 });
box('DrainWell', [1.18, -0.22, 0], [0.96, 0.36, 2.02], 0x3b6fd9, { roughness: 0.45 });

// Induced n-type electron inversion channel bridging Source and Drain.
box('InversionChannel', [0, -0.1, 0], [1.42, 0.12, 2.03], 0x4fae5c, { material: translucent(0x4fae5c, 0.85) });

// Insulating SiO2 gate oxide dielectric layer.
box('GateOxide', [0, 0.05, 0], [1.56, 0.14, 2.02], 0xf0ad4e, { material: translucent(0xf0ad4e, 0.72) });

// Polysilicon / metal Gate electrode sitting on the oxide.
box('GateElectrode', [0, 0.28, 0], [1.44, 0.28, 1.88], 0xd9534f, { metalness: 0.35, roughness: 0.35 });

// Metallic contact pads & terminal pins (Source, Gate, Drain, Body).
const pins = [
  ['S', -1.25, -0.04, 0.62],
  ['G', 0, 0.42, 0.82],
  ['D', 1.25, -0.04, 0.62],
];
for (const [tag, x, y0, h] of pins) {
  box('Terminal_Pad_' + tag, [x, y0 + 0.03, 0], [0.46, 0.08, 0.46], 0xe8c547, { metalness: 0.65, roughness: 0.28 });
  cylinder('Terminal_Pin_' + tag, [x, y0 + 0.06, 0], [x, y0 + h, 0], 0.055, 0xe8c547, { metalness: 0.65 });
  sphere('Terminal_Top_' + tag, [x, y0 + h, 0], 0.09, 0xe8c547, { metalness: 0.65 });
}
box('Terminal_Pad_B', [0, -1.14, 0], [2.4, 0.08, 1.4], 0xe8c547, { metalness: 0.65, roughness: 0.28 });
cylinder('Terminal_Pin_B', [0, -1.18, 0], [0, -1.56, 0], 0.06, 0xe8c547, { metalness: 0.65 });
`;

export const mosfet: Figure = {
  id: 'mosfet',
  number: 44,
  title: 'MOSFET transistor',
  subject: 'Engineering',
  caption: 'n-channel MOSFET · field-effect switch',
  verified: true,
  cameraOrbit: '26deg 22deg auto',
  script,
  parts: [
    {
      id: 'substrate',
      name: 'p-type silicon substrate',
      hint: 'p-Si body',
      meshes: ['Substrate'],
      facts: [
        {label: 'Doping', value: 'boron (p-type, holes)'},
        {label: 'Carrier concentration', value: '~10¹⁶ – 10¹⁷ cm⁻³'},
        {label: 'Zero-bias state', value: 'normally OFF'},
      ],
      notes:
        'The p-type silicon substrate (body) is lightly doped with acceptor atoms such as boron, making holes the majority carriers. With zero gate voltage applied, two back-to-back p-n junctions block current between Source and Drain.',
    },
    {
      id: 'source-drain',
      name: 'n⁺ Source & Drain wells',
      hint: 'n+ junctions',
      meshes: ['SourceWell', 'DrainWell'],
      facts: [
        {label: 'Doping', value: 'phosphorus / arsenic (n+)'},
        {label: 'Source role', value: 'supplies electrons'},
        {label: 'Drain role', value: 'collects electrons'},
      ],
      notes:
        'Two heavily doped n⁺ wells form the Source and Drain terminals, rich in free electrons. Because the structure is physically symmetric, the terminal at the lower potential acts as the Source emitting electrons into the channel.',
    },
    {
      id: 'channel',
      name: 'Inversion conduction channel',
      hint: 'e⁻ bridge',
      meshes: ['InversionChannel'],
      anchor: [0, -0.1, 1.02],
      facts: [
        {label: 'Condition', value: 'V_GS > V_th'},
        {label: 'Carriers', value: 'electrons (n-channel)'},
        {label: 'Triode / saturation', value: 'pinch-off at V_DS ≥ V_GS − V_th'},
      ],
      notes:
        'When positive gate voltage exceeds the threshold V_th, the electric field pushes holes down and attracts mobile electrons right beneath the oxide. This thin n-type inversion layer electrically bridges Source and Drain so current I_D can flow.',
    },
    {
      id: 'gate-oxide',
      name: 'SiO₂ gate oxide layer',
      hint: 'insulator',
      meshes: ['GateOxide'],
      anchor: [0.55, 0.05, 1.02],
      facts: [
        {label: 'Material', value: 'SiO₂ / high-κ HfO₂'},
        {label: 'Relative permittivity', value: 'ε_r ≈ 3.9 (SiO₂)'},
        {label: 'DC gate current', value: '≈ 0 (capacitive)'},
      ],
      notes:
        'A razor-thin silicon dioxide (or modern high-κ) dielectric insulates the Gate electrode from the silicon beneath. Because it blocks steady DC current, the MOSFET acts as a voltage-controlled capacitor whose gate draws almost zero static input current.',
    },
    {
      id: 'gate',
      name: 'Gate electrode',
      hint: 'V_GS control',
      meshes: ['GateElectrode'],
      facts: [
        {label: 'Material', value: 'polysilicon or metal'},
        {label: 'Control variable', value: 'V_GS electric field'},
        {label: 'Modulation', value: 'channel conductivity'},
      ],
      notes:
        'Applying voltage V_GS to the Gate sets the vertical electric field across the oxide, switching the transistor ON or OFF and modulating channel resistance. That field-effect control is why MOSFETs power nearly all digital CMOS logic and power converters.',
    },
    {
      id: 'terminals',
      name: 'Terminal contact pins',
      hint: 'S · G · D · B',
      meshes: ['Terminal'],
      anchor: [1.25, 0.56, 0],
      facts: [
        {label: '4 terminals', value: 'Source, Gate, Drain, Body'},
        {label: 'Contact metal', value: 'copper / aluminum / silicide'},
        {label: 'Body tie', value: 'usually tied to Source'},
      ],
      notes:
        'Low-resistance ohmic metal contacts bring signals out from the Gate, Source, Drain, and back-side Body terminal. In discrete three-pin power MOSFETs, the Body is internally shorted to the Source to prevent parasitic latch-up.',
    },
  ],
  layers: [
    {label: 'Silicon & wells', meshes: ['Substrate', 'SourceWell', 'DrainWell']},
    {label: 'Oxide & gate', meshes: ['GateOxide', 'GateElectrode']},
    {label: 'Channel & pins', meshes: ['InversionChannel', 'Terminal']},
  ],
  questions: [
    {
      kind: 'tap',
      prompt: 'Tap the insulating dielectric layer that blocks DC gate current while transmitting the electric field.',
      answer: 'gate-oxide',
      explain: 'The SiO₂ gate oxide forms an insulating barrier between the Gate electrode and the silicon channel.',
    },
    {
      kind: 'choice',
      prompt: 'What happens in an enhancement-mode n-channel MOSFET when V_GS is raised above the threshold voltage V_th?',
      options: [
        'The oxide melts to short the terminals',
        'Electrons are drawn under the oxide to form a conductive inversion channel',
        'Holes flow from Gate directly into the Drain',
        'The Source and Drain turn into p-type silicon',
      ],
      answer: 1,
      explain: 'A positive gate field repels holes and attracts electrons to the surface, creating an n-type inversion bridge.',
    },
    {
      kind: 'tap',
      prompt: 'Tap the thin conductive layer formed only when the transistor is biased ON.',
      answer: 'channel',
      explain: 'The inversion conduction channel bridges the two n⁺ wells whenever V_GS > V_th.',
    },
    {
      kind: 'choice',
      prompt: 'Why is a MOSFET’s steady-state input gate current practically zero compared to a bipolar junction transistor (BJT)?',
      options: [
        'Because the Gate sits atop an insulating oxide capacitor',
        'Because silicon has zero resistivity',
        'Because the Drain is grounded',
        'Because electrons cannot enter n+ wells',
      ],
      answer: 0,
      explain: 'The Gate is isolated by the SiO₂ dielectric, so it only draws tiny charging currents during voltage transitions.',
    },
    {
      kind: 'type',
      prompt: 'Why is an enhancement n-channel MOSFET normally OFF when V_GS = 0 V?',
      answer: 'Without positive gate bias, no inversion channel exists and the p-type body separates the two n+ wells with opposing p-n junctions that block current.',
      explain: 'At V_GS = 0, one of the Source/Drain p-n junctions is always reverse-biased, preventing conduction.',
    },
  ],
};
