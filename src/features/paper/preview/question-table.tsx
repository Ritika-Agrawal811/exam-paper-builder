import type { CSSProperties } from "react";

import { editable, type PaperTarget } from "@/features/paper/preview/paper-target";
import { QuestionContent } from "@/features/paper/preview/question-content";
import type { NumberedSection } from "@/features/paper/model/paper";
import {
  isWritten,
  questionMarks,
} from "@/features/paper/model/questions";

type QuestionTableProps = {
  sections: NumberedSection[];
  headingStyle: CSSProperties;
  questionStyle: CSSProperties;
  writtenStyle: CSSProperties;
  bodyStyle: CSSProperties;
  onSelect?: (target: PaperTarget) => void;
};

const cell = "border border-black px-[1cqw] py-[0.3cqw] align-top";

/** All sections share one three column table, numbered straight through. */
export function QuestionTable({
  sections,
  headingStyle,
  questionStyle,
  writtenStyle,
  bodyStyle,
  onSelect,
}: QuestionTableProps) {
  return (
    <table className="mt-[3cqw] w-full table-fixed border-collapse leading-[1.22] wrap-break-word">
      <colgroup>
        <col className="w-[9%]" />
        <col />
        <col className="w-[12%]" />
      </colgroup>
      {sections.map((section, sectionIndex) => (
        <tbody key={section.id}>
          <tr
            style={headingStyle}
            {...editable(
              onSelect,
              { itemId: `section-${section.id}` },
              `Edit ${section.name}`,
              "break-inside-avoid break-after-avoid [&>th]:py-[1.2cqw]",
            )}
          >
            {/* The column titles appear once, at the top of the table. */}
            <th className={`${cell} !align-middle text-left font-[inherit]`}>
              {sectionIndex === 0 && "S.NO"}
            </th>
            <th className={`${cell} !align-middle font-[inherit] uppercase`}>
              Section –{section.letter} ({section.name})
            </th>
            <th className={`${cell} !align-middle text-left font-[inherit]`}>
              {sectionIndex === 0 && "MARKS"}
            </th>
          </tr>

          {section.questions.map((question, index) => (
            <tr
              key={question.id}
              {...editable(
                onSelect,
                { itemId: `section-${section.id}`, questionId: question.id },
                `Edit question ${section.firstNumber + index}`,
                "break-inside-avoid",
              )}
            >
              <td style={questionStyle} className={`${cell} text-center`}>
                {section.firstNumber + index}
              </td>
              <td className={`${cell} px-[1.4cqw] pb-[1.2cqw]`}>
                <QuestionContent
                  question={question}
                  questionStyle={
                    isWritten(question.kind)
                      ? writtenStyle
                      : questionStyle
                  }
                  bodyStyle={bodyStyle}
                />
              </td>
              <td style={questionStyle} className={`${cell} text-center`}>
                {questionMarks(question) && `[${questionMarks(question)}]`}
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}
