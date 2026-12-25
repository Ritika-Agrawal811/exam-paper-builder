import Image from "next/image";

import type { PaperData } from "@/features/paper/model/paper";
import {
  marginMm,
  paperFonts,
  sizePt,
  type MarginSide,
  type TextPart,
} from "@/features/paper/model/paper-style";
import { editable, type PaperTarget } from "@/features/paper/preview/paper-target";
import { QuestionTable } from "@/features/paper/preview/question-table";
import { SectionedBody } from "@/features/paper/preview/sectioned-body";

// A4 width, used to convert real units into a share of the page's width.
const PAGE_WIDTH_MM = 210;
const PAGE_WIDTH_PT = 595;

/**
 * The paper itself. White in dark mode too, like paper.
 * Sizes are in cqw so the whole page scales together.
 */
export function Paper({
  layout,
  letterhead,
  classNumeral,
  instructions,
  paperStyle,
  sections,
  forPrint = false,
  onSelect,
}: PaperData & {
  /** Full A4 width, with the top and bottom margins left to PrintPaper. */
  forPrint?: boolean;
  /** Given for the preview, to open the editor of the part that was clicked. */
  onSelect?: (target: PaperTarget) => void;
}) {
  const {
    logo,
    schoolName,
    examName,
    subject,
    subjectCode,
    set,
    timeAllowed,
    maximumMarks,
  } = letterhead;

  const padding = (side: MarginSide) =>
    `${(marginMm(paperStyle, side) / PAGE_WIDTH_MM) * 100}cqw`;

  const sectioned = layout === "sectioned";
  const Body = sectioned ? SectionedBody : QuestionTable;

  function textStyle(part: TextPart) {
    const { bold, italic, underline } = paperStyle.text[part];
    const points = sizePt(paperStyle, part);

    return {
      fontSize: `${(points / PAGE_WIDTH_PT) * 100}cqw`,
      fontWeight: bold ? 700 : 400,
      fontStyle: italic ? "italic" : "normal",
      textDecorationLine: underline ? "underline" : "none",
    };
  }

  return (
    <article
      className={`${paperFonts[paperStyle.font].className} @container bg-white text-black ${
        forPrint
          ? "w-[210mm]"
          : "mx-auto aspect-[210/297] w-full max-w-2xl border border-neutral-300 shadow-md"
      }`}
    >
      <div
        className={forPrint ? "" : "flex min-h-full flex-col"}
        style={{
          paddingTop: forPrint ? 0 : padding("top"),
          paddingRight: padding("right"),
          paddingBottom: forPrint ? 0 : padding("bottom"),
          paddingLeft: padding("left"),
        }}
      >
        <div {...editable(onSelect, { itemId: "letterhead" }, "Edit letterhead")}>
        <header className="text-center uppercase leading-snug wrap-break-word">
          {logo && (
            <Image
              loading="eager"
              src={logo}
              alt="School logo"
              width={96}
              height={96}
              className="mx-auto mb-[1cqw] size-[12cqw] object-contain"
            />
          )}
          <h2
            style={textStyle("schoolName")}
            className={sectioned ? "underline" : undefined}
          >
            {schoolName}
          </h2>
          <div style={textStyle("examDetails")}>
            <p className={sectioned ? "underline" : undefined}>{examName}</p>
            {sectioned && <p>Grade: {classNumeral}</p>}
            {subject && (
              <p>
                {sectioned ? "Subject: " : "Sub-"}
                {subject}
                {subjectCode && ` (${subjectCode})`}
              </p>
            )}
            {!sectioned && <p>Class-{classNumeral}</p>}
          </div>
          {set && <p style={textStyle("set")}>Set-{set}</p>}
        </header>

        <div
          style={textStyle("timeAndMarks")}
          className="flex justify-between gap-4 border-b border-black pb-[0.5cqw]"
        >
          <span>Time Allowed: {timeAllowed}</span>
          <span>Maximum Marks: {maximumMarks}</span>
        </div>
        </div>

        {instructions.length > 0 && (
          <section
            {...editable(
              onSelect,
              { itemId: "instructions" },
              "Edit general instructions",
              "border-b border-black pb-[3cqw] leading-[1.22] wrap-break-word",
            )}
          >
            <h3 style={textStyle("instructionsHeading")}>
              {sectioned ? "General instructions" : "General Instructions:"}
            </h3>
            <ul style={textStyle("instructions")}>
              {instructions.map((line, index) => (
                <li key={index} className="flex break-inside-avoid">
                  <span aria-hidden className="w-[1.1em] shrink-0">
                    {sectioned ? "•" : "➢"}
                  </span>
                  <span className="min-w-0 flex-1">{line}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {sections.length > 0 && (
          <Body
            sections={sections}
            headingStyle={textStyle("sectionHeading")}
            questionStyle={textStyle("question")}
            writtenStyle={textStyle("writtenQuestion")}
            bodyStyle={textStyle("answers")}
            onSelect={onSelect}
          />
        )}
      </div>
    </article>
  );
}
