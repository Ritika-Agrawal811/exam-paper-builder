import type { Letterhead } from "@/features/paper/model/letterhead";
import type { PaperStyle } from "@/features/paper/model/paper-style";
import type { Question } from "@/features/paper/model/questions";

/** A section of the paper with the questions printed in it. */
export type NumberedSection = {
  id: string;
  letter: string;
  name: string;
  questions: Question[];
  firstNumber: number;
};

/** Everything the preview and both downloads are built from. */
export type PaperData = {
  letterhead: Letterhead;
  classNumeral: string;
  instructions: string[];
  paperStyle: PaperStyle;
  sections: NumberedSection[];
};
