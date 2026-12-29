import type { FormatId } from "@/features/paper/model/formats";

export const categories = [
  { id: "unit", label: "Unit Test" },
  { id: "main", label: "Main Exams" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

/** `folder` is where papers are saved under saved-paper/class-<id>/. */
export const exams = {
  "unit-test": {
    category: "unit",
    title: "Unit Test",
    folder: "unit",
    examName: "Unit Test (2026-27)",
  },
  "half-yearly": {
    category: "main",
    title: "Half Yearly",
    folder: "half-yearly",
    examName: "Half-Yearly Examination (2026-27)",
  },
  annual: {
    category: "main",
    title: "Annual Exam",
    folder: "annual",
    examName: "Annual Examination (2026-27)",
  },
} as const;

export type ExamId = keyof typeof exams;

export type ExamClass = {
  id: string;
  title: string;
  numeral: string;
  /** Empty until it is decided which exams the class has. */
  exams: readonly ExamId[];
  /** Where unit tests are set out differently from the main exams. */
  unitTestFormat?: FormatId;
};

const allExams: ExamId[] = ["unit-test", "half-yearly", "annual"];

export const classes: readonly ExamClass[] = [
  {
    id: "9",
    title: "9th Class",
    numeral: "IX",
    exams: allExams,
    unitTestFormat: "periodic-test",
  },
  { id: "10", title: "10th Class", numeral: "X", exams: [] },
  { id: "11", title: "11th Class", numeral: "XI", exams: allExams },
  { id: "12", title: "12th Class", numeral: "XII", exams: allExams },
];

/** The pattern that this class's papers of one exam follow. */
export const formatFor = (examClass: ExamClass, examId: ExamId): FormatId =>
  (exams[examId].category === "unit" && examClass.unitTestFormat) || "main";

export const findClass = (id: string) =>
  classes.find((examClass) => examClass.id === id);
