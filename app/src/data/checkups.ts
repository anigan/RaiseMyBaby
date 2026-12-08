import type { ScheduleDose } from './vaccineSchedules';

export interface CheckupSchedule {
  id: 'checkups';
  name: string;
  source: string;
  checked: string;
  doses: ScheduleDose[];
}

const c = (key: string, age: string, at: ScheduleDose['at'], note: string): ScheduleDose => ({
  key,
  name: `Well-child check-up · ${age}`,
  age,
  at,
  note,
});

/**
 * Routine well-child visits from birth to 5 years (AAP Bright Futures periodicity). Other countries use fewer
 * visits (e.g. NHS: 6–8 weeks, 1 year, 2–2½ years) — every entry can be edited or deleted.
 */
export const CHECKUP_SCHEDULE: CheckupSchedule = {
  id: 'checkups',
  name: 'Well-child visits (AAP Bright Futures)',
  source: 'AAP Bright Futures / Recommendations for Preventive Pediatric Health Care',
  checked: '2026-12',
  doses: [
    c('d3', '3–5 days', { days: 4 }, 'Weight, feeding, jaundice check.'),
    c('m1', '1 month', { months: 1 }, 'Growth, feeding and sleep.'),
    c('m2', '2 months', { months: 2 }, 'Growth and development; often with vaccines.'),
    c('m4', '4 months', { months: 4 }, 'Growth and development; often with vaccines.'),
    c('m6', '6 months', { months: 6 }, 'Starting solids, teeth, development.'),
    c('m9', '9 months', { months: 9 }, 'Developmental screening.'),
    c('m12', '12 months', { months: 12 }, 'Growth, anaemia and lead screening where advised.'),
    c('m15', '15 months', { months: 15 }, 'Growth and development.'),
    c('m18', '18 months', { months: 18 }, 'Developmental and autism screening.'),
    c('m24', '2 years', { months: 24 }, 'Developmental and autism screening.'),
    c('m30', '30 months', { months: 30 }, 'Developmental screening.'),
    c('y3', '3 years', { months: 36 }, 'Growth, blood pressure, vision.'),
    c('y4', '4 years', { months: 48 }, 'Vision and hearing checks.'),
    c('y5', '5 years', { months: 60 }, 'School readiness, vision and hearing.'),
  ],
};
