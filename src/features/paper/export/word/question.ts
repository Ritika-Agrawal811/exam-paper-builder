import {
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  WidthType,
  type IParagraphOptions,
} from "docx";

import {
  centred,
  noTableBorders,
  pixels,
  readImage,
  spread,
  twips,
  type TextBuilders,
} from "@/features/paper/export/word/blocks";
import type { TextPart } from "@/features/paper/model/paper-style";
import {
  isWritten,
  optionLabel,
  optionRows,
  printable,
  romanLabel,
  statementLabel,
  type Question,
} from "@/features/paper/model/questions";

/** The two ruled columns of a "match the following" question. */
function matchTable(
  pairs: Question["pairs"],
  inner: number,
  para: TextBuilders["para"],
) {
  const half = Math.floor(inner / 2);
  const cell = (child: Paragraph) =>
    new TableCell({
      width: { size: half, type: WidthType.DXA },
      margins: {
        top: twips(3),
        bottom: twips(3),
        left: twips(24),
        right: twips(6),
      },
      children: [child],
    });
  const item = (label: string, value: string) =>
    para("answers", `${label}  ${value}`);

  return new Table({
    width: { size: half * 2, type: WidthType.DXA },
    columnWidths: [half, half],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: ["Column A", "Column B"].map((title) =>
          cell(para("answers", title, centred, { bold: true })),
        ),
      }),
      ...pairs.map(
        (pair, i) =>
          new TableRow({
            cantSplit: true,
            children: [
              cell(item(romanLabel(i), pair.left)),
              cell(item(optionLabel(i), pair.right)),
            ],
          }),
      ),
    ],
  });
}

/** Options laid out several to a row, in a table without borders. */
function optionTable(
  count: number,
  perRow: number,
  option: (index: number) => string,
  inner: number,
  para: TextBuilders["para"],
) {
  const width = Math.floor(inner / perRow);

  return new Table({
    width: { size: width * perRow, type: WidthType.DXA },
    columnWidths: Array<number>(perRow).fill(width),
    layout: TableLayoutType.FIXED,
    borders: noTableBorders,
    rows: optionRows(count, perRow).map(
      (row) =>
        new TableRow({
          cantSplit: true,
          children: row.map(
            (i) =>
              new TableCell({
                width: { size: width, type: WidthType.DXA },
                margins: { left: 0, right: twips(6) },
                children: [para("answers", i === null ? "" : option(i))],
              }),
          ),
        }),
    ),
  });
}

/** What goes in the question's cell of the paper's table. */
export async function questionContent(
  question: Question,
  { run, para }: TextBuilders,
  /** Room inside the question column, after the cell's padding. */
  inner: number,
  /** Saves room: options close under their question, map places in one row. */
  tight = false,
) {
  const part: TextPart = isWritten(question.kind)
    ? "writtenQuestion"
    : "question";
  const { statements, options, places, pairs, parts, alternative } =
    printable(question);
  const content: (Paragraph | Table)[] = [para(part, question.text)];
  const body = (text: string, extra: IParagraphOptions = {}) =>
    content.push(para("answers", text, extra));
  const gap = { spacing: { before: twips(8) } };

  if (question.assertion || question.reason) {
    if (question.assertion) {
      content.push(
        para(part, `Assertion (A) : ${question.assertion}`, gap),
      );
    }
    if (question.reason) {
      content.push(
        para(
          part,
          `Reason (R) : ${question.reason}`,
          question.assertion ? {} : gap,
        ),
      );
    }
  }
  if (question.passage) body(question.passage);
  statements.forEach((text, i) => body(`${statementLabel(i)} : ${text}`));

  if (pairs.length > 0) {
    content.push(matchTable(pairs, inner, para));
  }

  if (question.image) {
    content.push(
      new Paragraph({
        children: [
          await readImage(
            question.image,
            pixels(inner / 20),
            pixels(220),
          ),
        ],
      }),
    );
  }

  if (options.length > 0) {
    const above = tight ? {} : gap;
    const title = question.kind === "mcq-match";
    if (title) content.push(para("question", "Options", gap));
    const perRow = question.optionsPerRow ?? 1;
    const option = (i: number) => `${optionLabel(i)} ${options[i]}`;

    if (perRow === 1) {
      options.forEach((_, i) =>
        body(option(i), i === 0 && !title ? above : {}),
      );
    } else {
      if (!title && !tight) content.push(new Paragraph(gap));
      content.push(optionTable(options.length, perRow, option, inner, para));
    }
  }

  if (tight && places.length > 0) {
    body(places.map((place, i) => `${optionLabel(i)} ${place}`).join("     "));
  } else {
    places.forEach((place, i) => body(`${romanLabel(i)} ${place}`));
  }

  if (parts.length > 0) content.push(new Paragraph(gap));
  parts.forEach((subQuestion, i) =>
    content.push(
      spread(
        run(
          "answers",
          `${romanLabel(places.length + i)} ${subQuestion.text}`,
        ),
        run("answers", subQuestion.marks ? `(${subQuestion.marks})` : ""),
        inner,
      ),
    ),
  );

  if (alternative) {
    content.push(para(part, "OR", centred, { bold: true }));
    content.push(para(part, alternative));
  }

  // Word requires a cell to end with a paragraph, and this adds room below.
  content.push(
    new Paragraph({
      spacing: tight
        ? { line: twips(4), lineRule: "exact" }
        : { before: twips(6) },
    }),
  );
  return content;
}
