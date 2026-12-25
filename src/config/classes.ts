export const categories = [
  { id: "unit", label: "Unit Test" },
  { id: "main", label: "Main Exams" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export const exams = {
  "unit-test": {
    category: "unit",
    title: "Unit Test",
    examName: "Unit Test (2026-27)",
  },
  "half-yearly": {
    category: "main",
    title: "Half Yearly",
    examName: "Half-Yearly Examination (2026-27)",
  },
  annual: {
    category: "main",
    title: "Annual Exam",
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
};

const allExams: ExamId[] = ["unit-test", "half-yearly", "annual"];

export const classes: readonly ExamClass[] = [
  { id: "9", title: "9th Class", numeral: "IX", exams: allExams },
  { id: "10", title: "10th Class", numeral: "X", exams: [] },
  { id: "11", title: "11th Class", numeral: "XI", exams: allExams },
  { id: "12", title: "12th Class", numeral: "XII", exams: allExams },
];

export const findClass = (id: string) =>
  classes.find((examClass) => examClass.id === id);
