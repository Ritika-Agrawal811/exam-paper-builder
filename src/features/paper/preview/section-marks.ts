import type { NumberedSection } from "@/features/paper/model/paper";

/** For example "(1 x 6 = 6)": marks each, times questions. */
export function sectionMarks({ marksEach, count }: NumberedSection) {
  const each = Number(marksEach);
  return each && count ? `(${each} x ${count} = ${each * count})` : "";
}
