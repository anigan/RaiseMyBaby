import type { Units } from '@/lib/types';
import { ChipGroup, Label } from './ui';

export function UnitsPicker({ units, onChange }: { units: Units; onChange: (u: Units) => void }) {
  return (
    <>
      <Label>Volume</Label>
      <ChipGroup options={[{ value: 'ml', label: 'ml' }, { value: 'oz', label: 'fl oz' }]} value={units.volume} onChange={(volume) => onChange({ ...units, volume })} />
      <Label>Weight</Label>
      <ChipGroup options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb & oz' }]} value={units.weight} onChange={(weight) => onChange({ ...units, weight })} />
      <Label>Length</Label>
      <ChipGroup options={[{ value: 'cm', label: 'cm' }, { value: 'in', label: 'inches' }]} value={units.length} onChange={(length) => onChange({ ...units, length })} />
    </>
  );
}
