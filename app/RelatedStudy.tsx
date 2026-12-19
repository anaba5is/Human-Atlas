import { ChevronRight } from "lucide-react";
import { PRACTICALS, type Practical } from "./practicals";
import { relatedStudy } from "./related-study";
import type { Sex } from "./anatomy";

export default function RelatedStudy({
  sex,
  ids,
  open,
}: {
  sex: Sex;
  ids: string[];
  open: (lesson: Practical, step: number) => void;
}) {
  const links = relatedStudy(PRACTICALS, sex, ids);
  if (!links.length) return null;
  return (
    <section className="related-study" aria-label="Related labs">
      <h3>Study in a lab</h3>
      {links.map(({ lesson, index }) => (
        <button key={lesson.id} type="button" onClick={() => open(lesson, index)}>
          <img src={"./plates/" + lesson.id + ".png"} alt="" loading="lazy" />
          <span>
            <small>
              {lesson.title} · Step {index + 1}
            </small>
            {lesson.steps[index].title}
          </span>
          <ChevronRight aria-hidden="true" />
        </button>
      ))}
    </section>
  );
}
