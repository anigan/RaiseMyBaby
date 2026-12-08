/**
 * Extracts vaccine names and appointment dates from OCR'd prescription / immunisation card text.
 * Pure heuristics — results are always shown to the parent for review before saving.
 */

export interface ParsedVaccine {
  name: string;
  date?: Date;
  line: string;
}

const VACCINE_PATTERNS: [RegExp, string][] = [
  [/\bhexa(xim|valent)|infanrix[\s-]*hexa|vaxelis\b/i, 'Hexavalent (DTaP-IPV-Hib-HepB)'],
  [/\bpenta(valent|xim)?\b|pentavac|easyfive/i, 'Pentavalent (DTP-Hib-HepB)'],
  [/\bdtap|dtwp|dtp|tdap|diphtheria/i, 'DTaP'],
  [/\bb\.?\s?c\.?\s?g\b/i, 'BCG'],
  [/\bhep(atitis)?[\s-]*b\b|\bhbv\b/i, 'Hepatitis B'],
  [/\bhep(atitis)?[\s-]*a\b|\bhav\b/i, 'Hepatitis A'],
  [/\bopv|\bbopv/i, 'Oral polio (OPV)'],
  [/\bf?ipv\b|polio/i, 'Polio (IPV)'],
  [/\bhib\b|haemophilus/i, 'Hib'],
  [/\bpcv\s?\d*|pneumoco|prevenar|synflorix|vaxneuvance/i, 'Pneumococcal (PCV)'],
  [/\brota|rv[15]\b|rotarix|rotateq|rotavac/i, 'Rotavirus'],
  [/\bmmrv?\b|measles|mumps|rubella/i, 'MMR'],
  [/\bMR\b/, 'MR (Measles-Rubella)'],
  [/varicella|chicken\s?pox|varivax/i, 'Varicella'],
  [/\btyphoid|\btcv\b|typbar/i, 'Typhoid conjugate'],
  [/influenza|\bflu\b/i, 'Influenza'],
  [/men[\s-]?(b|acwy|c)\b|meningoc|bexsero|nimenrix|menactra/i, 'Meningococcal'],
  [/\bJE\b|japanese\s*enceph/i, 'Japanese encephalitis'],
  [/\brsv\b|nirsevimab|beyfortus|synagis|palivizumab/i, 'RSV antibody'],
  [/vitamin\s*k/i, 'Vitamin K'],
];

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11,
};

function makeDate(y: number, m: number, d: number): Date | undefined {
  if (y < 100) y += 2000;
  const dt = new Date(y, m, d, 10, 0, 0, 0);
  return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d ? dt : undefined;
}

/** Finds the first date in a line. Numeric dates are read as day-first unless that's impossible. */
export function findDate(line: string, now: Date = new Date()): Date | undefined {
  let m = line.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m) return makeDate(+m[1], +m[2] - 1, +m[3]);

  m = line.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/);
  if (m) {
    const a = +m[1];
    const b = +m[2];
    const y = +m[3];
    return a > 12 || b <= 12 ? makeDate(y, b - 1, a) ?? makeDate(y, a - 1, b) : makeDate(y, a - 1, b);
  }

  m = line.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9})\.?,?\s+(\d{2,4})\b/i);
  if (m) {
    const mon = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (mon != null) return makeDate(+m[3], mon, +m[1]);
  }

  m = line.match(/\b([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{2,4})\b/i);
  if (m) {
    const mon = MONTHS[m[1].slice(0, 3).toLowerCase()];
    if (mon != null) return makeDate(+m[3], mon, +m[2]);
  }

  m = line.match(/\b(?:after|in)\s+(\d{1,2})\s*(day|week|wk|month|mo)s?\b/i);
  if (m) {
    const n = +m[1];
    const d = new Date(now);
    d.setHours(10, 0, 0, 0);
    if (/^d/i.test(m[2])) d.setDate(d.getDate() + n);
    else if (/^w/i.test(m[2])) d.setDate(d.getDate() + n * 7);
    else d.setMonth(d.getMonth() + n);
    return d;
  }
  return undefined;
}

function matchVaccine(line: string): string | undefined {
  for (const [re, name] of VACCINE_PATTERNS) if (re.test(line)) return name;
  return undefined;
}

export function parsePrescription(text: string, now: Date = new Date()): ParsedVaccine[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out: ParsedVaccine[] = [];
  let pendingDate: Date | undefined;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const name = matchVaccine(line);
    const date = findDate(line, now);
    if (name) {
      // A date on the vaccine line wins; otherwise look at the next line, then the most recent bare date.
      const nextDate = !date && i + 1 < lines.length && !matchVaccine(lines[i + 1]) ? findDate(lines[i + 1], now) : undefined;
      out.push({ name, date: date ?? nextDate ?? pendingDate, line });
    } else if (date) {
      pendingDate = date;
    }
  }

  const seen = new Set<string>();
  return out.filter((v) => {
    const key = `${v.name}|${v.date?.toDateString() ?? ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
