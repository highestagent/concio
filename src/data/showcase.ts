import {VERIFIED} from './catalog';
import type {Figure} from './types';

export type HeroSpecimenId =
  | 'human-heart'
  | 'dna'
  | 'water'
  | 'human-brain'
  | 'planetary-gears'
  | 'em-wave'
  | 'earth-interior'
  | 'human-eye';

export interface ShowcaseSpec {
  id: string;
  hook: string;
  caption: string;
  heroSpecimen?: HeroSpecimenId;
  shortLabel?: string;
}

export interface ShowcaseItem extends ShowcaseSpec {
  figure: Figure;
}

const SHOWCASE_SPECS: ShowcaseSpec[] = [
  {
    id: 'human-heart',
    heroSpecimen: 'human-heart',
    shortLabel: 'Heart',
    hook: 'Inside the 4-chamber pump',
    caption: 'Pull apart ventricles, valves, and the aortic arch in real PBR 3D.',
  },
  {
    id: 'dna',
    heroSpecimen: 'dna',
    shortLabel: 'DNA',
    hook: 'Unzip DNA’s antiparallel twist',
    caption: 'Trace 10 stacked base pairs and hydrogen bonds along one full B-DNA turn.',
  },
  {
    id: 'water',
    heroSpecimen: 'water',
    shortLabel: 'Water',
    hook: 'Why water bends at 104.5°',
    caption: 'See how two invisible lone pairs squeeze O–H bonds into life’s polar solvent.',
  },
  {
    id: 'human-brain',
    heroSpecimen: 'human-brain',
    shortLabel: 'Brain',
    hook: 'Slice open 86 billion neurons',
    caption: 'Isolate cortex lobes, cerebellum, and corpus callosum with live cross-sections.',
  },
  {
    id: 'planetary-gears',
    heroSpecimen: 'planetary-gears',
    shortLabel: 'Gears',
    hook: 'How planetary gears multiply torque',
    caption: 'Watch sun, planet, and ring gears divide motion inside automatic transmissions.',
  },
  {
    id: 'em-wave',
    heroSpecimen: 'em-wave',
    shortLabel: 'EM wave',
    hook: 'Watch light’s orthogonal fields race',
    caption: 'See electric and magnetic waves lock at 90° as energy travels through space.',
  },
  {
    id: 'earth-interior',
    heroSpecimen: 'earth-interior',
    shortLabel: 'Earth',
    hook: 'Peel back 6,371 km of Earth',
    caption: 'Cut from oceanic crust through convecting mantle to the solid iron inner core.',
  },
  {
    id: 'human-eye',
    heroSpecimen: 'human-eye',
    shortLabel: 'Eye',
    hook: 'How an eye focuses light onto the retina',
    caption: 'Dissect cornea, iris, crystalline lens, and optic nerve in photorealistic 3D.',
  },
  {
    id: 'four-stroke',
    hook: 'Inside a 4-stroke combustion cycle',
    caption: 'Follow intake, compression, power, and exhaust around piston, valves, and crank.',
  },
  {
    id: 'benzene',
    hook: 'Why benzene’s π ring refuses to break',
    caption: 'Inspect six delocalized electrons shared evenly above and below the carbon hexagon.',
  },
  {
    id: 'conic-sections',
    hook: 'Four curves hiding in one double cone',
    caption: 'Tilt a single cutting plane to reveal circle, ellipse, parabola, and hyperbola.',
  },
  {
    id: 'bacteriophage',
    hook: 'How a viral syringe injects DNA',
    caption: 'Explore the icosahedral capsid, contractile tail sheath, and landing legs of T4.',
  },
];

export function getShowcaseItems(): ShowcaseItem[] {
  const byId = new Map(VERIFIED.map((f) => [f.id, f]));
  const items: ShowcaseItem[] = [];
  for (const spec of SHOWCASE_SPECS) {
    const figure = byId.get(spec.id);
    if (figure) items.push({...spec, figure});
  }
  return items;
}
