import { Paragraph, Table, TextRun } from "docx";

import {
  caps,
  centred,
  pixels,
  readImage,
  rule,
  spread,
  type TextBuilders,
} from "@/features/paper/export/word/blocks";
import type { PaperData } from "@/features/paper/model/paper";

/** The letterhead and general instructions, above the question table. */
export async function headingContent(
  { layout, letterhead, classNumeral, instructions }: PaperData,
  { run, para }: TextBuilders,
  contentWidth: number,
) {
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

  const heading: (Paragraph | Table)[] = [];
  const sectioned = layout === "sectioned";
  const underlined = sectioned ? { underline: {} } : {};
  if (logo) {
    const size = pixels(64);
    heading.push(
      new Paragraph({
        ...centred,
        children: [await readImage(logo, size, size)],
      }),
    );
  }
  heading.push(para("schoolName", schoolName, centred, { ...caps, ...underlined }));
  const code = subjectCode && ` (${subjectCode})`;
  if (examName) {
    heading.push(
      para("examDetails", examName, centred, { ...caps, ...underlined }),
    );
  }
  for (const line of sectioned
    ? [`Grade: ${classNumeral}`, subject && `Subject: ${subject}${code}`]
    : [subject && `Sub-${subject}${code}`, `Class-${classNumeral}`]) {
    if (line) heading.push(para("examDetails", line, centred, caps));
  }
  if (set) heading.push(para("set", `Set-${set}`, centred, caps));

  heading.push(
    spread(
      run("timeAndMarks", `Time Allowed: ${timeAllowed}`),
      run("timeAndMarks", `Maximum Marks: ${maximumMarks}`),
      contentWidth,
      true,
    ),
  );

  if (instructions.length > 0) {
    heading.push(para(
        "instructionsHeading",
        sectioned ? "General instructions" : "General Instructions:",
      ),
    );
    for (const line of instructions) {
      heading.push(
        para("instructions", line, {
          numbering: { reference: "arrow", level: 0 },
        }),
      );
    }
    heading.push(
      new Paragraph({ border: { bottom: rule }, children: [new TextRun(" ")] }),
    );
  }

  return heading;
}
