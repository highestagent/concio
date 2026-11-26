import {BIOLOGY_FIGURES} from './figures/biology';
import {EARTH_FIGURES} from './figures/earth';
import {ENGINEERING_FIGURES} from './figures/engineering';
import {MATH_FIGURES} from './figures/math';
import {PHYSICS_FIGURES} from './figures/physics';
import {benzene} from './figures/benzene';
import {dna} from './figures/dna';
import {methane} from './figures/methane';
import {nacl} from './figures/nacl';
import {orbitals} from './figures/orbitals';
import {water} from './figures/water';
import type {Figure} from './types';

/** Checked by a person. Shipped with the app, so they work offline on first launch. */
export const VERIFIED: Figure[] = [
  water,
  methane,
  benzene,
  nacl,
  dna,
  orbitals,
  ...BIOLOGY_FIGURES,
  ...PHYSICS_FIGURES,
  ...EARTH_FIGURES,
  ...ENGINEERING_FIGURES,
  ...MATH_FIGURES,
];
