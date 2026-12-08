import type { LengthUnit, Units, VolumeUnit, WeightUnit } from './types';

export const ML_PER_OZ = 29.5735;
export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;

const round = (n: number, dp: number) => {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
};

export function mlTo(ml: number, unit: VolumeUnit): number {
  return unit === 'ml' ? round(ml, 0) : round(ml / ML_PER_OZ, 1);
}
export function toMl(value: number, unit: VolumeUnit): number {
  return unit === 'ml' ? value : value * ML_PER_OZ;
}
export function kgTo(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? round(kg, 3) : round(kg / KG_PER_LB, 2);
}
export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : value * KG_PER_LB;
}
export function cmTo(cm: number, unit: LengthUnit): number {
  return unit === 'cm' ? round(cm, 1) : round(cm / CM_PER_IN, 2);
}
export function toCm(value: number, unit: LengthUnit): number {
  return unit === 'cm' ? value : value * CM_PER_IN;
}

export function volumeLabel(units: Units) {
  return units.volume === 'ml' ? 'ml' : 'oz';
}

export function formatVolume(ml: number | undefined, units: Units): string {
  if (ml == null || Number.isNaN(ml)) return '–';
  return `${mlTo(ml, units.volume)} ${volumeLabel(units)}`;
}

export function formatWeight(kg: number | undefined, units: Units): string {
  if (kg == null || Number.isNaN(kg)) return '–';
  if (units.weight === 'kg') return `${round(kg, 3)} kg`;
  const totalOz = (kg / KG_PER_LB) * 16;
  let lb = Math.floor(totalOz / 16);
  let oz = round(totalOz - lb * 16, 1);
  if (oz >= 16) { lb += 1; oz = 0; }
  return `${lb} lb ${oz} oz`;
}

export function formatLength(cm: number | undefined, units: Units): string {
  if (cm == null || Number.isNaN(cm)) return '–';
  return `${cmTo(cm, units.length)} ${units.length}`;
}

/** Parses user input that may use a comma as decimal separator. Returns undefined for blank/invalid. */
export function parseNum(text: string | undefined): number | undefined {
  if (text == null) return undefined;
  const t = text.trim().replace(',', '.');
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}
