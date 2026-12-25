import { Arimo, Caladea, Carlito, Tinos } from "next/font/google";

// Open-source fonts with the same letter widths as the familiar office fonts.
// They are not preloaded because only the chosen one is needed.
const carlito = Carlito({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], preload: false });
const tinos = Tinos({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], preload: false });
const arimo = Arimo({ style: ["normal", "italic"], subsets: ["latin"], preload: false });
const caladea = Caladea({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], preload: false });

export const paperFonts = {
  calibri: { label: "Calibri (Carlito)", className: carlito.className },
  times: { label: "Times New Roman (Tinos)", className: tinos.className },
  arial: { label: "Arial (Arimo)", className: arimo.className },
  cambria: { label: "Cambria (Caladea)", className: caladea.className },
} as const;

export type PaperFont = keyof typeof paperFonts;

export const marginSides = [
  { id: "top", label: "Top" },
  { id: "right", label: "Right" },
  { id: "bottom", label: "Bottom" },
  { id: "left", label: "Left" },
] as const;

export const textParts = [
  { id: "schoolName", label: "School name" },
  { id: "examDetails", label: "Examination, subject and class" },
  { id: "set", label: "Set" },
  { id: "timeAndMarks", label: "Time and marks" },
  { id: "instructionsHeading", label: "Instructions heading" },
  { id: "instructions", label: "Instructions" },
  { id: "sectionHeading", label: "Table headings" },
  { id: "question", label: "MCQ and other questions, number and marks" },
  { id: "writtenQuestion", label: "VSA, SA and LA questions" },
  { id: "answers", label: "Question details and options" },
] as const;

export type MarginSide = (typeof marginSides)[number]["id"];
export type TextPart = (typeof textParts)[number]["id"];

export type TextStyle = {
  /** Points, as in a word processor. */
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
};

export type PaperStyle = {
  font: PaperFont;
  /** Millimetres. */
  margins: Record<MarginSide, number>;
  text: Record<TextPart, TextStyle>;
};

export const limits = {
  margin: { min: 0, max: 50 },
  size: { min: 8, max: 48 },
};

const bold = { bold: true, italic: false, underline: false };

export const defaultPaperStyle: PaperStyle = {
  font: "calibri",
  margins: { top: 12.7, right: 12.7, bottom: 12.7, left: 12.7 },
  text: {
    schoolName: { ...bold, size: 18, underline: true },
    examDetails: { ...bold, size: 16 },
    set: { ...bold, size: 14 },
    timeAndMarks: { ...bold, size: 14 },
    instructionsHeading: { ...bold, size: 14 },
    instructions: { ...bold, size: 14, bold: false },
    sectionHeading: { ...bold, size: 14 },
    question: { ...bold, size: 14 },
    writtenQuestion: { ...bold, size: 14, bold: false },
    answers: { ...bold, size: 14, bold: false },
  },
};

function clamp(value: number, range: typeof limits.size, fallback: number) {
  if (Number.isNaN(value)) return fallback;
  return Math.min(range.max, Math.max(range.min, value));
}

/** A typed margin kept in range, with the default while the field is empty. */
export const marginMm = (style: PaperStyle, side: MarginSide) =>
  clamp(style.margins[side], limits.margin, defaultPaperStyle.margins[side]);

/** A typed font size kept in range, with the default while the field is empty. */
export const sizePt = (style: PaperStyle, part: TextPart) =>
  clamp(style.text[part].size, limits.size, defaultPaperStyle.text[part].size);
