export const classes = [
  { id: "9", title: "9th Class", numeral: "IX" },
  { id: "10", title: "10th Class", numeral: "X" },
  { id: "11", title: "11th Class", numeral: "XI" },
  { id: "12", title: "12th Class", numeral: "XII" },
] as const;

export type ExamClass = (typeof classes)[number];

export function findClass(id: string): ExamClass | undefined {
  return classes.find((examClass) => examClass.id === id);
}
