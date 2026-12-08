import type { PoopColor, PoopTexture } from './types';

export const POOP_COLORS: { value: PoopColor; label: string; swatch: string; warn?: boolean }[] = [
  { value: 'yellow', label: 'Mustard', swatch: '#E8B930' },
  { value: 'brown', label: 'Brown', swatch: '#8D6E63' },
  { value: 'green', label: 'Green', swatch: '#7CB342' },
  { value: 'orange', label: 'Orange', swatch: '#FB8C00' },
  { value: 'black', label: 'Black', swatch: '#263238' },
  { value: 'red', label: 'Red', swatch: '#E53935', warn: true },
  { value: 'white', label: 'White/grey', swatch: '#E0E0E0', warn: true },
];

export const POOP_TEXTURES: { value: PoopTexture; label: string }[] = [
  { value: 'runny', label: 'Runny' },
  { value: 'seedy', label: 'Seedy' },
  { value: 'soft', label: 'Soft' },
  { value: 'mucousy', label: 'Mucousy' },
  { value: 'formed', label: 'Formed' },
  { value: 'hard', label: 'Hard' },
];

export const poopColor = (c?: PoopColor) => POOP_COLORS.find((x) => x.value === c);
