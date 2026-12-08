import type { GuideArticle, GuideCategory } from '../data/guide';

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function articleText(a: GuideArticle): string {
  const parts: string[] = [a.summary];
  for (const s of a.sections) {
    if (s.heading) parts.push(s.heading);
    if (s.text) parts.push(s.text);
    if (s.bullets) parts.push(...s.bullets);
  }
  if (a.seeDoctor) parts.push(...a.seeDoctor);
  return norm(parts.join(' '));
}

/**
 * Filters articles by category and free text. Every word of the query must appear somewhere; title hits rank above keyword hits, which rank above body-only hits. With an empty query the original order is kept.
 */
export function searchGuide(articles: GuideArticle[], query: string, category?: GuideCategory): GuideArticle[] {
  const pool = category ? articles.filter((a) => a.category === category) : articles;
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return pool;
  const scored: { a: GuideArticle; score: number; i: number }[] = [];
  pool.forEach((a, i) => {
    const title = norm(a.title);
    const keys = norm((a.keywords ?? []).join(' '));
    const body = articleText(a);
    let score = 0;
    for (const w of words) {
      if (title.includes(w)) score += 5;
      else if (keys.includes(w)) score += 3;
      else if (body.includes(w)) score += 1;
      else return;
    }
    scored.push({ a, score, i });
  });
  return scored.sort((x, y) => y.score - x.score || x.i - y.i).map((x) => x.a);
}

/** Articles whose age range includes `months`, most specific (narrowest range) first; general articles are excluded. */
export function articlesForAge(articles: GuideArticle[], months: number, limit = 6): GuideArticle[] {
  return articles
    .filter((a) => a.ageFromMonths != null || a.ageToMonths != null)
    .filter((a) => (a.ageFromMonths ?? 0) <= months && months <= (a.ageToMonths ?? Infinity))
    .map((a, i) => ({ a, i, span: (a.ageToMonths ?? 72) - (a.ageFromMonths ?? 0) }))
    .sort((x, y) => x.span - y.span || x.i - y.i)
    .slice(0, limit)
    .map((x) => x.a);
}
