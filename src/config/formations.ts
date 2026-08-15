import { FormationConfig, FormationKey } from '../types';

export const FORMATIONS: Record<FormationKey, FormationConfig> = {
  '4-3-3': {
    key: '4-3-3',
    name: '4-3-3 Klasik',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lb', label: 'LB', x: 15, y: 70 },
      { id: 'cb1', label: 'CB', x: 38, y: 74 },
      { id: 'cb2', label: 'CB', x: 62, y: 74 },
      { id: 'rb', label: 'RB', x: 85, y: 70 },
      { id: 'dm', label: 'DM', x: 50, y: 55 },
      { id: 'cm1', label: 'CM', x: 32, y: 40 },
      { id: 'cm2', label: 'CM', x: 68, y: 40 },
      { id: 'lw', label: 'LW', x: 18, y: 20 },
      { id: 'rw', label: 'RW', x: 82, y: 20 },
      { id: 'st', label: 'ST', x: 50, y: 14 },
    ]
  },
  '4-2-3-1': {
    key: '4-2-3-1',
    name: '4-2-3-1 Taktik',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lb', label: 'LB', x: 15, y: 70 },
      { id: 'cb1', label: 'CB', x: 38, y: 74 },
      { id: 'cb2', label: 'CB', x: 62, y: 74 },
      { id: 'rb', label: 'RB', x: 85, y: 70 },
      { id: 'cm1', label: 'CM', x: 35, y: 55 },
      { id: 'cm2', label: 'CM', x: 65, y: 55 },
      { id: 'aml', label: 'AML', x: 20, y: 34 },
      { id: 'amc', label: 'AMC', x: 50, y: 32 },
      { id: 'amr', label: 'AMR', x: 80, y: 34 },
      { id: 'st', label: 'ST', x: 50, y: 14 },
    ]
  },
  '4-4-2': {
    key: '4-4-2',
    name: '4-4-2 Çift Santrfor',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lb', label: 'LB', x: 15, y: 70 },
      { id: 'cb1', label: 'CB', x: 38, y: 74 },
      { id: 'cb2', label: 'CB', x: 62, y: 74 },
      { id: 'rb', label: 'RB', x: 85, y: 70 },
      { id: 'lm', label: 'LM', x: 15, y: 44 },
      { id: 'cm1', label: 'CM', x: 38, y: 46 },
      { id: 'cm2', label: 'CM', x: 62, y: 46 },
      { id: 'rm', label: 'RM', x: 85, y: 44 },
      { id: 'st1', label: 'ST', x: 35, y: 16 },
      { id: 'st2', label: 'ST', x: 65, y: 16 },
    ]
  },
  '4-1-4-1': {
    key: '4-1-4-1',
    name: '4-1-4-1 Defansif',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lb', label: 'LB', x: 15, y: 70 },
      { id: 'cb1', label: 'CB', x: 38, y: 74 },
      { id: 'cb2', label: 'CB', x: 62, y: 74 },
      { id: 'rb', label: 'RB', x: 85, y: 70 },
      { id: 'dm', label: 'DM', x: 50, y: 58 },
      { id: 'lm', label: 'LM', x: 16, y: 36 },
      { id: 'cm1', label: 'CM', x: 38, y: 38 },
      { id: 'cm2', label: 'CM', x: 62, y: 38 },
      { id: 'rm', label: 'RM', x: 84, y: 36 },
      { id: 'st', label: 'ST', x: 50, y: 14 },
    ]
  },
  '3-5-2': {
    key: '3-5-2',
    name: '3-5-2 Kanat Bekli',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'cb1', label: 'CB', x: 25, y: 74 },
      { id: 'cb2', label: 'CB', x: 50, y: 76 },
      { id: 'cb3', label: 'CB', x: 75, y: 74 },
      { id: 'lwb', label: 'LWB', x: 12, y: 50 },
      { id: 'cm1', label: 'CM', x: 35, y: 52 },
      { id: 'cm2', label: 'CM', x: 65, y: 52 },
      { id: 'rwb', label: 'RWB', x: 88, y: 50 },
      { id: 'amc', label: 'AMC', x: 50, y: 34 },
      { id: 'st1', label: 'ST', x: 36, y: 16 },
      { id: 'st2', label: 'ST', x: 64, y: 16 },
    ]
  },
  '3-4-3': {
    key: '3-4-3',
    name: '3-4-3 Hücum',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'cb1', label: 'CB', x: 25, y: 74 },
      { id: 'cb2', label: 'CB', x: 50, y: 76 },
      { id: 'cb3', label: 'CB', x: 75, y: 74 },
      { id: 'lm', label: 'LM', x: 15, y: 48 },
      { id: 'cm1', label: 'CM', x: 38, y: 50 },
      { id: 'cm2', label: 'CM', x: 62, y: 50 },
      { id: 'rm', label: 'RM', x: 85, y: 48 },
      { id: 'lw', label: 'LW', x: 20, y: 18 },
      { id: 'rw', label: 'RW', x: 80, y: 18 },
      { id: 'st', label: 'ST', x: 50, y: 14 },
    ]
  },
  '5-3-2': {
    key: '5-3-2',
    name: '5-3-2 Kontra',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lwb', label: 'LWB', x: 12, y: 68 },
      { id: 'cb1', label: 'CB', x: 30, y: 74 },
      { id: 'cb2', label: 'CB', x: 50, y: 76 },
      { id: 'cb3', label: 'CB', x: 70, y: 74 },
      { id: 'rwb', label: 'RWB', x: 88, y: 68 },
      { id: 'cm1', label: 'CM', x: 30, y: 44 },
      { id: 'dm', label: 'DM', x: 50, y: 48 },
      { id: 'cm2', label: 'CM', x: 70, y: 44 },
      { id: 'st1', label: 'ST', x: 36, y: 16 },
      { id: 'st2', label: 'ST', x: 64, y: 16 },
    ]
  },
  '5-4-1': {
    key: '5-4-1',
    name: '5-4-1 Katenerçyo',
    slots: [
      { id: 'gk', label: 'GK', x: 50, y: 88 },
      { id: 'lwb', label: 'LWB', x: 12, y: 68 },
      { id: 'cb1', label: 'CB', x: 30, y: 74 },
      { id: 'cb2', label: 'CB', x: 50, y: 76 },
      { id: 'cb3', label: 'CB', x: 70, y: 74 },
      { id: 'rwb', label: 'RWB', x: 88, y: 68 },
      { id: 'lm', label: 'LM', x: 15, y: 42 },
      { id: 'cm1', label: 'CM', x: 38, y: 44 },
      { id: 'cm2', label: 'CM', x: 62, y: 44 },
      { id: 'rm', label: 'RM', x: 85, y: 42 },
      { id: 'st', label: 'ST', x: 50, y: 14 },
    ]
  }
};
