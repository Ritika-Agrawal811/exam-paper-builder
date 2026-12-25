import Image from "next/image";
import type { CSSProperties } from "react";

import {
  optionLabel,
  printable,
  romanLabel,
  statementLabel,
  type Question,
} from "@/features/paper/model/questions";

type QuestionContentProps = {
  question: Question;
  questionStyle: CSSProperties;
  bodyStyle: CSSProperties;
  /** Saves room: options close under their question, map places in one row. */
  tight?: boolean;
};

/** The two columns of a "match the following" question. Spacing follows the font size. */
function MatchTable({ pairs }: { pairs: Question["pairs"] }) {
  const cell = "border border-black py-[0.25em] align-top";

  return (
    <table className="my-[1cqw] w-full table-fixed border-collapse">
      <thead>
        <tr>
          <th className={cell}>Column A</th>
          <th className={cell}>Column B</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map(({ left, right }, i) => (
          <tr key={i}>
            {[
              { label: romanLabel(i), value: left },
              { label: optionLabel(i), value: right },
            ].map(({ label, value }) => (
              <td key={label} className={`${cell} pr-[0.5em] pl-[2.2em]`}>
                <div className="flex gap-[0.5em]">
                  <span className="shrink-0">{label}</span>
                  <span className="min-w-0">{value}</span>
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** How a question is printed. Blank fields are left out. */
export function QuestionContent({
  question,
  questionStyle,
  bodyStyle,
  tight = false,
}: QuestionContentProps) {
  const { kind, text, assertion, reason, passage, image } = question;
  const { statements, options, places, pairs, parts, alternative } =
    printable(question);
  const perRow = question.optionsPerRow ?? 1;

  return (
    <>
      <p style={questionStyle} className="whitespace-pre-wrap">
        {text}
      </p>

      <div style={bodyStyle}>
        {(assertion || reason) && (
          <div style={questionStyle} className="mt-[1.5cqw]">
            {assertion && <p>Assertion (A) : {assertion}</p>}
            {reason && <p>Reason (R) : {reason}</p>}
          </div>
        )}
        {passage && <p className="whitespace-pre-wrap">{passage}</p>}

        {statements.map((statement, i) => (
          <p key={i}>
            {statementLabel(i)} : {statement}
          </p>
        ))}

        {pairs.length > 0 && <MatchTable pairs={pairs} />}

        {image && (
          <Image
            src={image}
            alt={kind === "map" ? "Outline map" : "Image for this question"}
            loading="eager"
            width={600}
            height={400}
            className="my-[1cqw] h-auto max-h-[45cqw] w-auto max-w-full"
          />
        )}

        {options.length > 0 && (
          <div className={tight ? "" : "mt-[2.5cqw]"}>
            {kind === "mcq-match" && <p style={questionStyle}>Options</p>}
            {/* Filled column by column, so (a) and (b) sit above each other. */}
            <ol
              className="grid grid-flow-col gap-x-[2cqw]"
              style={{
                gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${Math.ceil(options.length / perRow)}, auto)`,
              }}
            >
              {options.map((option, i) => (
                <li key={i}>
                  {optionLabel(i)} {option}
                </li>
              ))}
            </ol>
          </div>
        )}

        {places.length > 0 && (
          <ol className={tight ? "flex flex-wrap gap-x-[3cqw]" : ""}>
            {places.map((place, i) => (
              <li key={i}>
                {tight ? optionLabel(i) : romanLabel(i)} {place}
              </li>
            ))}
          </ol>
        )}

        {parts.length > 0 && (
          <ol className="mt-[2cqw]">
            {parts.map((part, i) => (
              <li key={i} className="flex justify-between gap-[2cqw]">
                <span>
                  {romanLabel(places.length + i)} {part.text}
                </span>
                <span>{part.marks && `(${part.marks})`}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {alternative && (
        <div style={questionStyle}>
          <p className="my-[1cqw] text-center font-bold">OR</p>
          <p className="whitespace-pre-wrap">{alternative}</p>
        </div>
      )}
    </>
  );
}
