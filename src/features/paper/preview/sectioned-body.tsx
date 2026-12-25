import type { CSSProperties } from "react";

import type { NumberedSection } from "@/features/paper/model/paper";
import { isWritten } from "@/features/paper/model/questions";
import { editable, type PaperTarget } from "@/features/paper/preview/paper-target";
import { QuestionContent } from "@/features/paper/preview/question-content";
import { sectionMarks } from "@/features/paper/preview/section-marks";

type SectionedBodyProps = {
  sections: NumberedSection[];
  headingStyle: CSSProperties;
  questionStyle: CSSProperties;
  writtenStyle: CSSProperties;
  bodyStyle: CSSProperties;
  onSelect?: (target: PaperTarget) => void;
};

/** Each section under its own heading, with the questions numbered in a list. */
export function SectionedBody({
  sections,
  headingStyle,
  questionStyle,
  writtenStyle,
  bodyStyle,
  onSelect,
}: SectionedBodyProps) {
  return (
    <div className="leading-[1.22] wrap-break-word">
      {sections.map((section) => (
        <section key={section.id} className="mt-[3cqw]">
          <div
            style={headingStyle}
            {...editable(
              onSelect,
              { itemId: `section-${section.id}` },
              `Edit ${section.name}`,
              "break-inside-avoid break-after-avoid text-center",
            )}
          >
            <h3 className="uppercase">Section – {section.letter}</h3>
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-[1cqw]">
              <p className="col-start-2">{section.name}</p>
              <p className="text-right">{sectionMarks(section)}</p>
            </div>
          </div>

          {section.questions.map((question, index) => (
            <div
              key={question.id}
              {...editable(
                onSelect,
                { itemId: `section-${section.id}`, questionId: question.id },
                `Edit question ${section.firstNumber + index}`,
                "mt-[1.5cqw] flex break-inside-avoid gap-[1cqw]",
              )}
            >
              <span
                style={isWritten(question.kind) ? writtenStyle : questionStyle}
                className="w-[4cqw] shrink-0"
              >
                {section.firstNumber + index}.
              </span>
              <div className="min-w-0 flex-1">
                <QuestionContent
                  question={question}
                  questionStyle={
                    isWritten(question.kind) ? writtenStyle : questionStyle
                  }
                  bodyStyle={bodyStyle}
                  tight
                />
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
