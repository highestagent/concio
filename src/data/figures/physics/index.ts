import type {Figure} from '../../types';
import {barMagnet} from './bar-magnet';
import {bohrHydrogen} from './bohr-hydrogen';
import {convexLens} from './convex-lens';
import {emWave} from './em-wave';
import {inclinedPlane} from './inclined-plane';
import {lorentzForce} from './lorentz-force';
import {prismDispersion} from './prism-dispersion';
import {simplePendulum} from './simple-pendulum';
import {solenoid} from './solenoid';
import {standingWaves} from './standing-waves';

export const PHYSICS_FIGURES: Figure[] = [
  emWave,
  barMagnet,
  lorentzForce,
  convexLens,
  prismDispersion,
  solenoid,
  inclinedPlane,
  simplePendulum,
  standingWaves,
  bohrHydrogen,
];
