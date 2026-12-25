import {
  defaultInstructions,
  type Instructions,
} from "@/features/paper/model/instructions";
import {
  defaultLetterhead,
  type Letterhead,
} from "@/features/paper/model/letterhead";
import {
  defaultQuestions,
  type QuestionsBySection,
} from "@/features/paper/model/questions";

/**
 * How the paper is set out. A "table" lists every section in one ruled table;
 * "sectioned" heads each section with its marks and has no table.
 */
export type Layout = "table" | "sectioned";

/** The pattern a paper follows, and what a new one starts with. */
export type PaperFormat = {
  layout: Layout;
  letterhead: Letterhead;
  instructions: Instructions;
  questions: QuestionsBySection;
};

const section = (
  id: string,
  name: string,
  questionCount: string,
  marksEach: string,
) => ({ id, name, questionCount, marksEach });

const marked = (type: keyof Instructions["types"], marks: string) => ({
  ...defaultInstructions.types[type],
  marks,
});

export const paperFormats = {
  main: {
    layout: "table",
    letterhead: defaultLetterhead,
    instructions: defaultInstructions,
    questions: defaultQuestions,
  },
  // Follows the school's Periodic Test 2 paper for class 9.
  "periodic-test": {
    layout: "sectioned",
    letterhead: {
      ...defaultLetterhead,
      examName: "Periodic Test – 2: Session 2026-27",
      set: "",
      timeAllowed: "1 hour",
      maximumMarks: "20",
    },
    instructions: {
      ...defaultInstructions,
      totalQuestions: "12",
      sections: [
        section("objective", "Objective Type Questions", "6", "1"),
        section("vsa", "Very Short Answer Type Questions", "2", "2"),
        section("case", "Case Study Based Questions", "1", "2"),
        section("sa", "Short Answer Type Questions", "2", "3"),
        section("map", "Map Based Questions", "1", "2"),
      ],
      // The marks a newly added question starts with.
      types: {
        ...defaultInstructions.types,
        mcq: marked("mcq", "1"),
        cbq: marked("cbq", "2"),
        map: marked("map", "2"),
      },
      internalChoice: false,
    },
    questions: {},
  },
} satisfies Record<string, PaperFormat>;

export type FormatId = keyof typeof paperFormats;
