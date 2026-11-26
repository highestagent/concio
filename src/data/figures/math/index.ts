import type {Figure} from '../../types';
import {conicSections} from './conic-sections';
import {crossProduct} from './cross-product';
import {eigenvectors3d} from './eigenvectors-3d';
import {frenetHelix} from './frenet-helix';
import {gaussianBell} from './gaussian-bell';
import {platonicDuals} from './platonic-duals';
import {saddleSurface} from './saddle-surface';
import {sphericalCoords} from './spherical-coords';
import {trigHelix} from './trig-helix';
import {volumeRevolution} from './volume-revolution';

export const MATH_FIGURES: Figure[] = [
  sphericalCoords,
  conicSections,
  crossProduct,
  platonicDuals,
  frenetHelix,
  saddleSurface,
  gaussianBell,
  volumeRevolution,
  trigHelix,
  eigenvectors3d,
];
