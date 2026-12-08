export type FormulaType =
  | 'standard'
  | 'sensitive'
  | 'comfort'
  | 'reflux'
  | 'hypoallergenic'
  | 'amino-acid'
  | 'soy'
  | 'lactose-free'
  | 'preterm'
  | 'goat'
  | 'organic'
  | 'a2';

export type Region = 'US' | 'UK' | 'IN' | 'CA' | 'AU' | 'EU';

export interface Formula {
  brand: string;
  name: string;
  types: FormulaType[];
  regions: Region[];
}

const f = (brand: string, name: string, types: FormulaType[], regions: Region[]): Formula => ({ brand, name, types, regions });

/**
 * Offline catalogue of widely sold infant (stage 1 / 0–12 month) formulas. Not exhaustive; users can always
 * type a name that is not listed. Product names are trademarks of their owners.
 */
export const FORMULAS: Formula[] = [
  // Abbott – Similac
  f('Similac', '360 Total Care', ['standard'], ['US']),
  f('Similac', 'Pro-Advance', ['standard'], ['US', 'CA']),
  f('Similac', 'Advance', ['standard'], ['US', 'IN']),
  f('Similac', 'Sensitive', ['sensitive', 'lactose-free'], ['US']),
  f('Similac', 'Pro-Sensitive', ['sensitive'], ['US', 'CA']),
  f('Similac', 'Total Comfort', ['comfort'], ['US', 'CA']),
  f('Similac', 'Spit-Up', ['reflux'], ['US']),
  f('Similac', 'Alimentum', ['hypoallergenic'], ['US', 'CA']),
  f('Similac', 'NeoSure', ['preterm'], ['US', 'CA', 'IN']),
  f('Similac', 'Soy Isomil', ['soy'], ['US', 'CA']),
  f('Similac', 'Organic', ['organic'], ['US']),
  // Reckitt / Mead Johnson – Enfamil & Nutramigen
  f('Enfamil', 'NeuroPro Infant', ['standard'], ['US']),
  f('Enfamil', 'Infant', ['standard'], ['US']),
  f('Enfamil', 'Enspire', ['standard'], ['US']),
  f('Enfamil', 'A+', ['standard'], ['CA', 'IN']),
  f('Enfamil', 'Gentlease', ['comfort', 'sensitive'], ['US', 'CA']),
  f('Enfamil', 'A.R.', ['reflux'], ['US', 'CA']),
  f('Enfamil', 'Reguline', ['comfort'], ['US']),
  f('Enfamil', 'ProSobee', ['soy'], ['US', 'CA']),
  f('Enfamil', 'EnfaCare', ['preterm'], ['US', 'CA']),
  f('Enfamil', 'PurAmino', ['amino-acid', 'hypoallergenic'], ['US']),
  f('Nutramigen', 'LGG', ['hypoallergenic'], ['US', 'UK', 'CA', 'AU', 'EU']),
  // Nestlé – Gerber, NAN, Lactogen, SMA, Alfamino
  f('Gerber', 'Good Start GentlePro', ['standard'], ['US']),
  f('Gerber', 'Good Start SoothePro', ['comfort'], ['US']),
  f('Gerber', 'Good Start Soy', ['soy'], ['US']),
  f('Gerber', 'Extensive HA', ['hypoallergenic'], ['US']),
  f('Nestlé', 'Good Start', ['standard'], ['CA']),
  f('NAN', 'Pro 1', ['standard'], ['IN', 'EU']),
  f('NAN', 'Optipro 1', ['standard'], ['IN', 'EU']),
  f('NAN', 'Excella Pro 1', ['standard'], ['IN']),
  f('NAN', 'Supreme Pro 1', ['standard'], ['AU', 'EU']),
  f('NAN', 'Comfort', ['comfort'], ['AU', 'EU']),
  f('NAN', 'AR', ['reflux'], ['AU', 'EU']),
  f('NAN', 'Lactose Free', ['lactose-free'], ['IN', 'AU']),
  f('Pre-NAN', 'Preterm', ['preterm'], ['IN', 'EU']),
  f('Lactogen', '1', ['standard'], ['IN']),
  f('Lactogen', 'Pro 1', ['standard'], ['IN']),
  f('SMA', 'PRO First Infant Milk', ['standard'], ['UK']),
  f('SMA', 'Little Steps First Infant Milk', ['standard'], ['UK']),
  f('SMA', 'Advanced First Infant Milk', ['standard'], ['UK']),
  f('SMA', 'Comfort', ['comfort'], ['UK']),
  f('SMA', 'PRO Anti-Reflux', ['reflux'], ['UK']),
  f('SMA', 'LF', ['lactose-free'], ['UK']),
  f('SMA', 'Gold Prem 2', ['preterm'], ['UK']),
  f('Alfamino', 'Infant', ['amino-acid', 'hypoallergenic'], ['US', 'UK']),
  // Danone / Nutricia – Aptamil, Cow & Gate, Karicare, Neocate, Dexolac
  f('Aptamil', 'First Infant Milk', ['standard'], ['UK']),
  f('Aptamil', 'Profutura First Infant Milk', ['standard'], ['UK']),
  f('Aptamil', 'Gold+ Pronutra 1', ['standard'], ['AU', 'IN']),
  f('Aptamil', 'Profutura 1', ['standard'], ['AU']),
  f('Aptamil', 'Comfort', ['comfort'], ['UK', 'AU']),
  f('Aptamil', 'Anti-Reflux', ['reflux'], ['UK', 'AU']),
  f('Aptamil', 'Lactose Free', ['lactose-free'], ['UK']),
  f('Aptamil', 'Pepti 1', ['hypoallergenic'], ['UK', 'AU']),
  f('Aptamil', 'Preterm', ['preterm'], ['UK', 'AU']),
  f('Cow & Gate', 'First Infant Milk', ['standard'], ['UK']),
  f('Cow & Gate', 'Comfort', ['comfort'], ['UK']),
  f('Cow & Gate', 'Anti-Reflux', ['reflux'], ['UK']),
  f('Karicare', 'Infant Formula 1', ['standard'], ['AU']),
  f('Karicare', 'Goat Milk 1', ['goat'], ['AU']),
  f('Neocate', 'LCP', ['amino-acid', 'hypoallergenic'], ['UK', 'AU', 'EU']),
  f('Neocate', 'Syneo', ['amino-acid', 'hypoallergenic'], ['UK', 'US']),
  f('Dexolac', '1', ['standard'], ['IN']),
  // Others
  f('Kendamil', 'Classic First Infant Milk', ['standard'], ['UK', 'US']),
  f('Kendamil', 'Organic First Infant Milk', ['organic'], ['UK', 'US', 'AU']),
  f('Kendamil', 'Goat First Infant Milk', ['goat'], ['UK', 'US']),
  f('HiPP', 'Organic Combiotic First Infant Milk', ['organic'], ['UK']),
  f('HiPP', 'Dutch Stage 1', ['organic'], ['EU', 'US']),
  f('HiPP', 'German Pre', ['organic'], ['EU', 'US']),
  f('HiPP', 'Comfort', ['comfort'], ['UK', 'EU']),
  f('HiPP', 'HA', ['hypoallergenic'], ['EU']),
  f('Holle', 'Organic Stage 1', ['organic'], ['EU', 'US']),
  f('Holle', 'Goat Stage 1', ['goat', 'organic'], ['EU', 'US']),
  f('Bobbie', 'Organic Infant Formula', ['organic'], ['US']),
  f('Bobbie', 'Gentle', ['comfort', 'organic'], ['US']),
  f("Earth's Best", 'Organic Dairy', ['organic'], ['US', 'CA']),
  f("Earth's Best", 'Organic Sensitivity', ['sensitive', 'organic'], ['US']),
  f('Kirkland Signature', 'ProCare', ['standard'], ['US', 'CA']),
  f("Parent's Choice", 'Infant', ['standard'], ['US']),
  f('up&up', 'Infant', ['standard'], ['US']),
  f("President's Choice", 'Infant Formula', ['standard'], ['CA']),
  f('Little Steps', 'First Infant Milk', ['standard'], ['UK']),
  f('Mamia', 'First Infant Milk', ['standard'], ['UK']),
  f('a2', 'Platinum Premium Infant', ['a2'], ['AU', 'US']),
  f('S-26', 'Gold Original', ['standard'], ['AU']),
  f('S-26', 'Gold Comfort', ['comfort'], ['AU']),
  f('Alula', 'Gold Original', ['standard'], ['AU']),
  f("Bellamy's", 'Organic Infant Formula', ['organic'], ['AU']),
  f('Bubs', 'Organic Grass Fed Infant', ['organic'], ['AU', 'US']),
  f('Bubs', 'Goat Milk Infant', ['goat'], ['AU', 'US']),
  f('Oli6', 'Goat Milk Infant', ['goat'], ['AU']),
  f('Nature One', 'Dairy Gold Premium Infant', ['standard'], ['AU']),
  f('Nusobee', 'Soy', ['soy'], ['IN']),
  f('Lactodex', '1', ['standard'], ['IN']),
];

export const FORMULA_TYPE_LABEL: Record<FormulaType, string> = {
  standard: 'Standard',
  sensitive: 'Sensitive',
  comfort: 'Comfort / gas',
  reflux: 'Anti-reflux',
  hypoallergenic: 'Hypoallergenic',
  'amino-acid': 'Amino-acid',
  soy: 'Soy',
  'lactose-free': 'Lactose-free',
  preterm: 'Preterm',
  goat: 'Goat milk',
  organic: 'Organic',
  a2: 'A2 protein',
};

export const formulaLabel = (x: Pick<Formula, 'brand' | 'name'>) => `${x.brand} ${x.name}`;
