import { reviewMap } from './question-links.ts';
import { BLOCKS } from './course-content.ts';
import { PRACTICALS, type Practical } from './practicals.ts';
import type { RecordsByLesson } from './studio';

const lookup = new Map(PRACTICALS.map((l) => [l.id, l]));
export const chapters = BLOCKS.map((block, index) => ({
  ...block,
  index,
  labs: block.lessons.map((id) => lookup.get(id)).filter((l): l is Practical => !!l),
}));
export const orderedLabs = chapters.flatMap((b) => b.labs);
export const chapterFor = (id?: string) => chapters.find((b) => b.id === id || b.lessons.includes(id ?? ''));
export const labFor = (id?: string) => (id ? lookup.get(id) : undefined);
export const ordinal = (index: number) => String(index + 1).padStart(2, '0');
export const labNumber = (id: string) => ordinal(orderedLabs.findIndex((l) => l.id === id));

export function resumePoint(records: RecordsByLesson, maleOnly = false) {
  for (const block of chapters) {
    const waiting = block.labs.find((l) => (!maleOnly || l.sex === 'male') && records[l.id]?.score == null);
    if (!waiting) continue;
    if (block.labs[0] === waiting && records[waiting.id]?.step == null) return block.id;
    return waiting.id;
  }
  return chapters[0].id;
}

export function reviewIndex(lesson: Practical, qIndex: number) {
  const mapped = reviewMap[lesson.id]?.[qIndex];
  if (mapped) return mapped - 1;
  const question = lesson.questions[qIndex];
  if (question?.correctIds) {
    const matched = lesson.steps.findIndex((s) =>
      s.highlight.some((id) => question.correctIds?.includes(id)),
    );
    if (matched !== -1) return matched;
  }
  return Math.min(qIndex, lesson.steps.length - 1);
}
