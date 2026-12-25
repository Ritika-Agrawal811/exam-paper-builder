import {
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  WidthType,
} from "docx";

import {
  caps,
  centred,
  noTableBorders,
  twips,
  type TextBuilders,
} from "@/features/paper/export/word/blocks";
import { questionContent } from "@/features/paper/export/word/question";
import type { NumberedSection } from "@/features/paper/model/paper";
import { isWritten } from "@/features/paper/model/questions";
import { sectionMarks } from "@/features/paper/preview/section-marks";

/** A question's number beside its content, as a row without borders. */
function questionRow(
  widths: number[],
  children: (Paragraph | Table)[][],
  cantSplit: boolean,
) {
  return new TableRow({
    cantSplit,
    children: children.map(
      (content, i) =>
        new TableCell({
          width: { size: widths[i], type: WidthType.DXA },
          margins: { left: 0, right: 0, bottom: twips(4) },
          children: content,
        }),
    ),
  });
}

/** Each section under its own heading, with the questions numbered in a list. */
export async function sectionedContent(
  sections: NumberedSection[],
  builders: TextBuilders,
  contentWidth: number,
) {
  const { para } = builders;
  const content: (Paragraph | Table)[] = [];
  const number = twips(24);

  for (const section of sections) {
    content.push(
      new Paragraph({ spacing: { before: twips(8) } }),
      para(
        "sectionHeading",
        `Section – ${section.letter}`,
        { ...centred, keepNext: true },
        caps,
      ),
      // The title is centred on the page, with the marks at the right edge.
      para("sectionHeading", `\t${section.name}\t${sectionMarks(section)}`, {
        keepNext: true,
        tabStops: [
          { type: TabStopType.CENTER, position: Math.round(contentWidth / 2) },
          { type: TabStopType.RIGHT, position: contentWidth },
        ],
      }),
    );

    if (section.questions.length === 0) continue;

    // One table for the section, so that no spacing is needed between tables.
    const widths = [number, contentWidth - number];
    const rows: TableRow[] = [];
    for (const [i, question] of section.questions.entries()) {
      const part = isWritten(question.kind) ? "writtenQuestion" : "question";
      rows.push(
        questionRow(
          widths,
          [
            [para(part, `${section.firstNumber + i}.`)],
            await questionContent(question, builders, widths[1], true),
          ],
          // Long questions may need to break across pages.
          question.kind !== "case" && !question.image,
        ),
      );
    }
    content.push(
      new Table({
        width: { size: contentWidth, type: WidthType.DXA },
        columnWidths: widths,
        layout: TableLayoutType.FIXED,
        borders: noTableBorders,
        rows,
      }),
    );
  }

  return content;
}
