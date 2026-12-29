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
  blankQuestionTableRow,
  isWritten,
  optionLabel,
  optionRows,
  pairLabel,
  printable,
  romanLabel,
  statementLabel,
  type Question,
} from "@/features/paper/model/questions";

function sequenceTable(
  question: Question,
  inner: number,
  para: TextBuilders["para"],
) {
  const width = Math.floor(inner / 3);
  const widths = [width, width, inner - width * 2];
  const row = (cells: string[], heading = false) =>
    new TableRow({
      children: cells.map((text, index) =>
        new TableCell({
          width: { size: widths[index], type: WidthType.DXA },
          margins: {
            top: twips(3),
            bottom: twips(3),
            left: twips(6),
            right: twips(6),
          },
          children: [
            para("answers", text, heading ? centred : {}, heading ? { bold: true } : {}),
          ],
        }),
      ),
    });

  return new Table({
    width: { size: inner, type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [
      row(question.tableHeaders ?? blankQuestionTableRow(), true),
      ...(question.tableRows ?? []).map((cells) => row(cells)),
    ],
  });
}

/** The two ruled columns of a "match the following" question. */
function matchTable(
  pairs: Question["pairs"],
  inner: number,
  para: TextBuilders["para"],
  correctPair: boolean,
) {
  const numberWidth = correctPair ? Math.floor(inner / 10) : 0;
  const half = Math.floor((inner - numberWidth) / 2);
  const widths = correctPair ? [numberWidth, half, half] : [half, half];
  const cell = (child: Paragraph, width: number) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      margins: {
        top: twips(3),
        bottom: twips(3),
        left: twips(8),
        right: twips(6),
      },
      children: [child],
    });
  const item = (label: string, value: string) =>
    para("answers", `${label}  ${value}`);

  return new Table({
    width: { size: widths.reduce((sum, width) => sum + width, 0), type: WidthType.DXA },
    columnWidths: widths,
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: (correctPair ? ["", "Column A", "Column B"] : ["Column A", "Column B"]).map((title, index) =>
          cell(para("answers", title, centred, { bold: true }), widths[index]),
        ),
      }),
      ...pairs.map(
        (pair, i) =>
          new TableRow({
            cantSplit: true,
            children: correctPair
              ? [
                  cell(para("answers", pairLabel(i)), numberWidth),
                  cell(para("answers", pair.left), half),
                  cell(para("answers", pair.right), half),
                ]
              : [
                  cell(item(romanLabel(i), pair.left), half),
                  cell(item(optionLabel(i), pair.right), half),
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
  if (question.passageTitle?.trim()) {
    content.push(
      para("answers", question.passageTitle.trim(), centred, { bold: true }),
    );
  }
  if (question.passage) body(question.passage);
  statements.forEach((text, i) => body(`${statementLabel(i)} : ${text}`));

  if (question.kind === "mcq-sequence") {
    content.push(sequenceTable(question, inner, para));
  }

  if (pairs.length > 0) {
    content.push(matchTable(pairs, inner, para, question.kind === "mcq-correct-pair"));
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

  if (question.kind !== "mcq-correct-pair" && options.length > 0) {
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
