import type {Figure} from '../../types';
import {animalCell} from './animal-cell';
import {bacteriophage} from './bacteriophage';
import {chemicalSynapse} from './chemical-synapse';
import {chloroplast} from './chloroplast';
import {humanBrain} from './human-brain';
import {humanEye} from './human-eye';
import {humanHeart} from './human-heart';
import {mitochondrion} from './mitochondrion';
import {myelinatedNeuron} from './myelinated-neuron';
import {phospholipidBilayer} from './phospholipid-bilayer';

export const BIOLOGY_FIGURES: Figure[] = [
  humanHeart,
  humanBrain,
  myelinatedNeuron,
  animalCell,
  phospholipidBilayer,
  mitochondrion,
  chloroplast,
  humanEye,
  bacteriophage,
  chemicalSynapse,
];
