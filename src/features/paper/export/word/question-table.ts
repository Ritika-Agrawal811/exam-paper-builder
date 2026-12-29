import {
  Paragraph,
  Table,
  TableCell,
  TableRow,
  VerticalAlignTable,
  WidthType,
} from "docx";

import {
  caps,
  centred,
  twips,
  type TextBuilders,
} from "@/features/paper/export/word/blocks";
import { questionContent } from "@/features/paper/export/word/question";
import type { NumberedSection } from "@/features/paper/model/paper";
import { questionMarks } from "@/features/paper/model/questions";

/** Points at each side of the question column, to match the preview. */
const questionPadding = 8;

/** The S.NO, question and MARKS rows of every section. */
export async function questionRows(
  sections: NumberedSection[],
  builders: TextBuilders,
  /** Width of each of the three columns. */
  columns: number[],
) {
  const { para } = builders;

  const cell = (
    column: number,
    children: (Paragraph | Table)[],
    centre = false,
    padding = 2,
  ) =>
    new TableCell({
      width: { size: columns[column], type: WidthType.DXA },
      verticalAlign: centre ? VerticalAlignTable.CENTER : VerticalAlignTable.TOP,
      margins: {
        top: twips(padding),
        bottom: twips(padding),
        left: twips(column === 1 ? questionPadding : 3),
        right: twips(column === 1 ? questionPadding : 3),
      },
      children,
    });

  const rows: TableRow[] = [];
  for (const [index, section] of sections.entries()) {
    const title = `Section –${section.letter} (${section.name})`;
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          cell(0, [para("sectionHeading", index ? "" : "S.NO")], true, 7),
          cell(1, [para("sectionHeading", title, centred, caps)], true, 7),
          cell(2, [para("sectionHeading", index ? "" : "MARKS")], true, 7),
        ],
      }),
    );

    for (const [i, question] of section.questions.entries()) {
      const marks = questionMarks(question);
      rows.push(
        new TableRow({
          // Long rows may need to break across pages.
          cantSplit: question.kind !== "case" && !question.image,
          children: [
            cell(0, [
              para("question", String(section.firstNumber + i), centred),
            ]),
            cell(
              1,
              await questionContent(question, builders, columns[1] - twips(2 * questionPadding)),
            ),
            cell(2, [para("question", marks && `[${marks}]`, centred)]),
          ],
        }),
      );
    }
  }

  return rows;
}
