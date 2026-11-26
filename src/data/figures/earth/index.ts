import type {Figure} from '../../types';
import {atmosphereLayers} from './atmosphere-layers';
import {axialTilt} from './axial-tilt';
import {earthInterior} from './earth-interior';
import {globalCirculation} from './global-circulation';
import {midOceanRidge} from './mid-ocean-ridge';
import {moonPhases} from './moon-phases';
import {stratovolcano} from './stratovolcano';
import {subductionZone} from './subduction-zone';
import {tectonicFault} from './tectonic-fault';
import {waterCycle} from './water-cycle';

export const EARTH_FIGURES: Figure[] = [
  earthInterior,
  axialTilt,
  subductionZone,
  midOceanRidge,
  stratovolcano,
  atmosphereLayers,
  globalCirculation,
  waterCycle,
  moonPhases,
  tectonicFault,
];
