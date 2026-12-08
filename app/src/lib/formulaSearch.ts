import { FORMULAS, FORMULA_TYPE_LABEL, formulaLabel, type Formula } from '../data/formulas';

/** Lowercases, strips accents and punctuation so "Nestlé A.R." matches "nestle ar". */
export function normalise(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
}

const compact = (s: string) => s.replace(/\s+/g, '');

function haystack(x: Formula): { words: string[]; joined: string } {
  const text = normalise(`${formulaLabel(x)} ${x.types.map((t) => `${t} ${FORMULA_TYPE_LABEL[t]}`).join(' ')} ${x.regions.join(' ')}`);
  return { words: text.split(' '), joined: compact(text) };
}

const INDEX = FORMULAS.map((x) => ({ x, ...haystack(x), label: normalise(formulaLabel(x)) }));

/**
 * Every query token must prefix-match a word (or appear in the punctuation-free text, so "ar" finds "A.R.").
 * Results that start with the query or match on brand rank first.
 */
export function searchFormulas(query: string, limit = 8, region?: string): Formula[] {
  const q = normalise(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const scored: { x: Formula; score: number }[] = [];
  for (const item of INDEX) {
    let score = 0;
    let ok = true;
    for (const t of tokens) {
      if (item.words.some((w) => w.startsWith(t))) score += 2;
      else if (item.joined.includes(t)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (item.label.startsWith(q)) score += 5;
    if (normalise(item.x.brand).startsWith(tokens[0])) score += 2;
    if (region && item.x.regions.includes(region as Formula['regions'][number])) score += 1;
    scored.push({ x: item.x, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || formulaLabel(a.x).localeCompare(formulaLabel(b.x)))
    .slice(0, limit)
    .map((s) => s.x);
}

export function findFormula(name: string | undefined): Formula | undefined {
  if (!name) return undefined;
  const n = normalise(name);
  return INDEX.find((i) => i.label === n)?.x;
}
