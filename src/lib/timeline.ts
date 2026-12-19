// Parcours : expériences et formation réunies dans une seule timeline, avec les filtres et leurs compteurs.
import { cv } from '../data/cv';

// detail : projets ou matières, en petit ; note : phrase personnelle, en citation.
export type TimelineItem = { period: string; title: string; where: string; detail?: string; note?: string; kind: 'xp' | 'edu' };
export type Filter = 'all' | TimelineItem['kind'];

export const timeline: TimelineItem[] = [
  ...cv.experiences.map((xp) => ({
    period: xp.period,
    title: xp.role,
    where: `${xp.company}, ${xp.context.toLowerCase()}`,
    detail: xp.projects.map((p) => p.name).join(' · '),
    kind: 'xp' as const,
  })),
  ...cv.education.map((e) => ({
    period: e.period,
    title: e.title,
    where: e.school,
    detail: e.detail,
    note: 'note' in e ? e.note : undefined,
    kind: 'edu' as const,
  })),
];

const count = (f: Filter) => (f === 'all' ? timeline.length : timeline.filter((t) => t.kind === f).length);

export const filters: { id: Filter; label: string; count: number }[] = [
  { id: 'all', label: 'Tout', count: count('all') },
  { id: 'xp', label: 'Expériences', count: count('xp') },
  { id: 'edu', label: 'Formation', count: count('edu') },
];
