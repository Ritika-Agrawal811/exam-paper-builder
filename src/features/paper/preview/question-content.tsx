import Image from "next/image";
import type { CSSProperties } from "react";

import {
  blankQuestionTableRow,
  optionLabel,
  pairLabel,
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
function MatchTable({
  pairs,
  correctPair,
}: {
  pairs: Question["pairs"];
  correctPair: boolean;
}) {
  const cell = "border border-black py-[0.25em] align-top";

  return (
    <table className="my-[1cqw] w-full table-fixed border-collapse">
      {correctPair && (
        <colgroup>
          <col className="w-[10%]" />
          <col className="w-[45%]" />
          <col className="w-[45%]" />
        </colgroup>
      )}
      <thead>
        <tr>
          {correctPair && <th className={cell} />}
          <th className={cell}>Column A</th>
          <th className={cell}>Column B</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map(({ left, right }, i) => (
          <tr key={i}>
            {correctPair && (
              <td className={`${cell} px-[0.5em]`}>{pairLabel(i)}</td>
            )}
            {[
              { label: romanLabel(i), value: left, side: "left" },
              { label: optionLabel(i), value: right, side: "right" },
            ].map(({ label, value, side }) => (
              <td key={side} className={`${cell} pr-[0.5em] pl-[0.6em]`}>
                <div className="flex gap-[0.5em]">
                  {!correctPair && <span className="shrink-0">{label}</span>}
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
  const {
    kind,
    text,
    assertion,
    reason,
    passageTitle,
    passage,
    image,
  } = question;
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
        {passageTitle?.trim() && (
          <p className="mt-[1cqw] mx-4 text-center font-bold">
            {passageTitle.trim()}
          </p>
        )}
        {passage && <p className="whitespace-pre-wrap">{passage}</p>}

        {statements.map((statement, i) => (
          <p key={i}>
            {statementLabel(i)} : {statement}
          </p>
        ))}

        {kind === "mcq-sequence" && (
          <table className="my-[1cqw] w-full table-fixed border-collapse">
            <thead>
              <tr>
                {(question.tableHeaders ?? blankQuestionTableRow()).map((heading, i) => (
                  <th key={i} scope="col" className="border border-black px-[0.5em] py-[0.25em] whitespace-pre-wrap">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(question.tableRows ?? []).map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="border border-black px-[0.5em] py-[0.25em] align-top whitespace-pre-wrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {pairs.length > 0 && (
          <MatchTable pairs={pairs} correctPair={kind === "mcq-correct-pair"} />
        )}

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

        {kind !== "mcq-correct-pair" && options.length > 0 && (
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
