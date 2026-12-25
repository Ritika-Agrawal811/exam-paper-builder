import {
  AlignmentType,
  BorderStyle,
  ImageRun,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
  type IParagraphOptions,
} from "docx";

import {
  sizePt,
  type PaperStyle,
  type TextPart,
} from "@/features/paper/model/paper-style";

// Units: twips are 1/20 pt. Image sizes are in pixels at 96 per inch.
export const twips = (points: number) => Math.round(points * 20);
export const pixels = (points: number) => (points * 96) / 72;

export const rule = {
  style: BorderStyle.SINGLE,
  size: 6,
  color: "000000",
  space: 1,
};
export const noBorder = { style: BorderStyle.NONE, size: 0, color: "auto" };
export const noTableBorders = {
  top: noBorder,
  bottom: noBorder,
  left: noBorder,
  right: noBorder,
  insideHorizontal: noBorder,
  insideVertical: noBorder,
};

export const centred = { alignment: AlignmentType.CENTER };
export const caps = { allCaps: true };

export async function readImage(
  dataUrl: string,
  maxWidth: number,
  maxHeight: number,
) {
  const image = new window.Image();
  image.src = dataUrl;
  await image.decode();
  const scale = Math.min(
    1,
    maxWidth / image.naturalWidth,
    maxHeight / image.naturalHeight,
  );

  return new ImageRun({
    type: dataUrl.startsWith("data:image/png") ? "png" : "jpg",
    data: await (await fetch(dataUrl)).arrayBuffer(),
    transformation: {
      width: image.naturalWidth * scale,
      height: image.naturalHeight * scale,
    },
  });
}

/** Builders for text in the styles chosen for this paper. */
export function textBuilders(paperStyle: PaperStyle) {
  /** A run of text in the style chosen for that part of the paper. */
  function run(part: TextPart, text: string, extra = {}) {
    const { bold, italic, underline } = paperStyle.text[part];
    const size = Math.round(sizePt(paperStyle, part) * 2); // half points
    return new TextRun({
      text,
      size,
      bold,
      italics: italic,
      underline: underline ? {} : undefined,
      ...extra,
    });
  }

  /** A paragraph in one style. Line breaks in the text are kept. */
  const para = (
    part: TextPart,
    text: string,
    options: IParagraphOptions = {},
    extra = {},
  ) =>
    new Paragraph({
      ...options,
      children: text
        .split("\n")
        .map((line, i) => run(part, line, i ? { break: 1, ...extra } : extra)),
    });

  return { run, para };
}

export type TextBuilders = ReturnType<typeof textBuilders>;

/**
 * Text at the left and right ends of one line. An invisible table lines up
 * reliably in every word processor, unlike tab stops.
 */
export function spread(
  start: TextRun,
  end: TextRun,
  width: number,
  underlined = false,
) {
  const endWidth = Math.round(width * 0.4);
  const side = (
    child: TextRun,
    size: number,
    alignment: (typeof AlignmentType)[keyof typeof AlignmentType],
  ) =>
    new TableCell({
      width: { size, type: WidthType.DXA },
      margins: { left: 0, right: 0 },
      borders: underlined ? { bottom: rule } : undefined,
      children: [new Paragraph({ alignment, children: [child] })],
    });

  return new Table({
    width: { size: width, type: WidthType.DXA },
    columnWidths: [width - endWidth, endWidth],
    layout: TableLayoutType.FIXED,
    borders: noTableBorders,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          side(start, width - endWidth, AlignmentType.LEFT),
          side(end, endWidth, AlignmentType.RIGHT),
        ],
      }),
    ],
  });
}
