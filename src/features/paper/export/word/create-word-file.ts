import {
  AlignmentType,
  convertMillimetersToTwip,
  Document,
  LevelFormat,
  Packer,
  Paragraph,
  Table,
  TableLayoutType,
  WidthType,
} from "docx";

import { textBuilders, twips } from "@/features/paper/export/word/blocks";
import { headingContent } from "@/features/paper/export/word/heading";
import { questionRows } from "@/features/paper/export/word/question-table";
import { sectionedContent } from "@/features/paper/export/word/sectioned-body";
import type { PaperData } from "@/features/paper/model/paper";
import {
  marginMm,
  sizePt,
  type PaperFont,
} from "@/features/paper/model/paper-style";

// Word uses the fonts the preview's look-alikes stand in for.
const fontNames: Record<PaperFont, string> = {
  calibri: "Calibri",
  times: "Times New Roman",
  arial: "Arial",
  cambria: "Cambria",
};

export async function createWordFile(paper: PaperData): Promise<Blob> {
  const { paperStyle, sections } = paper;
  const pageWidth = convertMillimetersToTwip(210);
  const left = convertMillimetersToTwip(marginMm(paperStyle, "left"));
  const right = convertMillimetersToTwip(marginMm(paperStyle, "right"));
  const contentWidth = pageWidth - left - right;
  const columns = [0.09, 0.79, 0.12].map((share) =>
    Math.round(contentWidth * share),
  );

  const builders = textBuilders(paperStyle);
  const heading = await headingContent(paper, builders, contentWidth);
  const sectioned = paper.layout === "sectioned";
  const rows = sectioned
    ? []
    : await questionRows(sections, builders, columns);

  const body = [...heading];
  if (sectioned) {
    body.push(...(await sectionedContent(sections, builders, contentWidth)));
  }
  if (rows.length > 0) {
    body.push(
      new Paragraph({}),
      new Table({
        width: { size: contentWidth, type: WidthType.DXA },
        columnWidths: columns,
        layout: TableLayoutType.FIXED,
        rows,
      }),
    );
  }

  const arrowIndent = twips(sizePt(paperStyle, "instructions") * 1.1);
  const document = new Document({
    styles: {
      default: { document: { run: { font: fontNames[paperStyle.font] } } },
    },
    numbering: {
      config: [
        {
          reference: "arrow",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: sectioned ? "•" : "➢",
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: {
                  indent: { left: arrowIndent, hanging: arrowIndent },
                },
                run: { font: "Segoe UI Symbol" },
              },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: pageWidth,
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(marginMm(paperStyle, "top")),
              right,
              bottom: convertMillimetersToTwip(marginMm(paperStyle, "bottom")),
              left,
            },
          },
        },
        children: body,
      },
    ],
  });

  return Packer.toBlob(document);
}
