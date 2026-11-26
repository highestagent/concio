import type {Figure} from '../../types';
import {dcMotor} from './dc-motor';
import {planetaryGears} from './planetary-gears';
import {warrenTruss} from './warren-truss';
import {fourStroke} from './four-stroke';
import {airfoilLift} from './airfoil-lift';
import {cantileverBeam} from './cantilever-beam';
import {centrifugalPump} from './centrifugal-pump';
import {mosfet} from './mosfet';
import {heatExchanger} from './heat-exchanger';
import {differentialGear} from './differential-gear';

export const ENGINEERING_FIGURES: Figure[] = [
  dcMotor,
  planetaryGears,
  warrenTruss,
  fourStroke,
  airfoilLift,
  cantileverBeam,
  centrifugalPump,
  mosfet,
  heatExchanger,
  differentialGear,
];
