import type { QuestionTypeId } from "@/features/paper/model/instructions";
import { createId } from "@/lib/id";

/** The choices in the "Add question" dialog. `type` picks the default marks. */
export const questionGroups = [
  {
    heading: "Multiple choice (MCQ)",
    kinds: [
      { id: "mcq-simple", label: "Simple options", type: "mcq" },
      { id: "mcq-sequence", label: "Complete the table", type: "mcq" },
      { id: "mcq-statements", label: "Statement based", type: "mcq" },
      { id: "mcq-reasoning", label: "Assertion and reasoning", type: "mcq" },
      { id: "mcq-match", label: "Match the following", type: "mcq" },
      { id: "mcq-correct-pair", label: "Identify correct pair", type: "mcq" },
      { id: "mcq-image", label: "Identify the image", type: "mcq" },
    ],
  },
  {
    heading: "Very short answer",
    kinds: [
      { id: "vsa", label: "Single question", type: "vsa" },
      { id: "vsa-choice", label: "With a choice (OR)", type: "vsa" },
    ],
  },
  {
    heading: "Short answer",
    kinds: [
      { id: "sa", label: "Single question", type: "sa" },
      { id: "sa-choice", label: "With a choice (OR)", type: "sa" },
    ],
  },
  {
    heading: "Long answer",
    kinds: [
      { id: "la", label: "Single question", type: "la" },
      { id: "la-choice", label: "With a choice (OR)", type: "la" },
    ],
  },
  {
    heading: "Case study and map",
    kinds: [
      { id: "case", label: "Case study", type: "cbq" },
      { id: "map", label: "Map based", type: "map" },
    ],
  },
] as const satisfies readonly {
  heading: string;
  kinds: readonly { id: string; label: string; type: QuestionTypeId }[];
}[];

export type QuestionKind = (typeof questionGroups)[number]["kinds"][number]["id"];

export type QuestionTableRow = [string, string, string];

export const blankQuestionTableRow = (): QuestionTableRow => ["", "", ""];

/** For example "Short answer: With a choice (OR)". */
export function kindName(kind: QuestionKind) {
  for (const { heading, kinds } of questionGroups) {
    const match = kinds.find(({ id }) => id === kind);
    if (match) return `${heading}: ${match.label}`;
  }
  return "";
}

/** A kind only uses the fields that apply to it. */
export type Question = {
  id: string;
  kind: QuestionKind;
  text: string;
  marks: string;
  /** Kept, but left off the paper. */
  archived: boolean;
  /** Printed as P, Q, R, S. */
  statements: string[];
  /** Printed as (a), (b), (c), (d). */
  options: string[];
  /** For MCQs. Missing means one. */
  optionsPerRow?: number;
  assertion: string;
  reason: string;
  /** Rows of the two columns to be matched. */
  pairs: { left: string; right: string }[];
  /** Three-column table for an MCQ, optional for older saved questions. */
  tableHeaders?: QuestionTableRow;
  tableRows?: QuestionTableRow[];
  /** A data URL. */
  image: string;
  alternative: string;
  /** Optional heading printed above a case study passage. */
  passageTitle?: string;
  passage: string;
  /** Sub questions of a case study or map question. */
  parts: { text: string; marks: string }[];
  /** Places to be marked on a map. */
  places: string[];
};

/** Questions of each section, keyed by section id. */
export type QuestionsBySection = Record<string, Question[]>;

export const statementLabel = (index: number) =>
  String.fromCharCode("P".charCodeAt(0) + index);

export const optionLabel = (index: number) =>
  `(${String.fromCharCode("a".charCodeAt(0) + index)})`;

export const romanLabel = (index: number) =>
  `(${["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"][index] ?? index + 1})`;

export function pairLabel(index: number) {
  const numerals: [number, string][] = [
    [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"],
    [100, "c"], [90, "xc"], [50, "l"], [40, "xl"],
    [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
  ];
  let value = index + 1;
  let label = "";
  for (const [amount, numeral] of numerals) {
    while (value >= amount) {
      label += numeral;
      value -= amount;
    }
  }
  return `${label})`;
}

/** Whether the marks come from the sub questions, not from the marks field. */
export const isMarkedByParts = ({ kind, parts }: Question) =>
  kind === "case" || (kind === "map" && parts.length > 0);

export function questionMarks(question: Question) {
  const { marks, parts } = question;
  if (!isMarkedByParts(question)) return marks;
  const total = parts.reduce((sum, part) => sum + (Number(part.marks) || 0), 0);
  return total ? String(total) : "";
}

/** Very short, short and long answers have their own text style. */
export const isWritten = (kind: QuestionKind) => /^(vsa|sa|la)(-|$)/.test(kind);

const filled = (values: string[]) => values.filter((value) => value.trim());

/** A question's content as it is printed, with blank entries left out. */
export function printable(question: Question) {
  return {
    statements: filled(question.statements),
    options: filled(question.options),
    places: filled(question.places),
    pairs: question.pairs.filter(
      ({ left, right }) => left.trim() || right.trim(),
    ),
    parts: question.parts.filter((part) => part.text.trim()),
    alternative: question.kind.endsWith("-choice")
      ? question.alternative.trim() && question.alternative
      : "",
  };
}

export const optionsPerRowChoices = [1, 2, 4];

/**
 * Lays options out in rows, reading down each column first: with two per row,
 * (a) and (b) are on the left and (c) and (d) on the right. Cells hold the
 * option's index, or null where a row runs short.
 */
export function optionRows(count: number, perRow: number) {
  const rowCount = Math.ceil(count / perRow);

  return Array.from({ length: rowCount }, (_, row) =>
    Array.from({ length: perRow }, (_, column) => {
      const index = column * rowCount + row;
      return index < count ? index : null;
    }),
  );
}

const blanks = (count: number) => Array<string>(count).fill("");

export function createQuestion(kind: QuestionKind, marks: string): Question {
  const question: Question = {
    id: createId(),
    kind,
    text: "",
    marks,
    archived: false,
    statements: [],
    options: kind.startsWith("mcq") && kind !== "mcq-correct-pair" ? blanks(4) : [],
    assertion: "",
    reason: "",
    pairs: [],
    image: "",
    alternative: "",
    passageTitle: "",
    passage: "",
    parts: [],
    places: [],
  };

  switch (kind) {
    case "mcq-sequence":
      return {
        ...question,
        tableHeaders: blankQuestionTableRow(),
        tableRows: [blankQuestionTableRow(), blankQuestionTableRow()],
      };
    case "mcq-statements":
      return { ...question, statements: blanks(4) };
    case "mcq-reasoning":
      return {
        ...question,
        text: "Two statements are given below — Assertion (A) and Reason (R). Read both and choose the correct option:",
        options: [
          "Both A and R are true and R is the correct explanation of A.",
          "Both A and R are true but R is not the correct explanation of A.",
          "A is true but R is false.",
          "A is false but R is true.",
        ],
      };
    case "mcq-match":
      return {
        ...question,
        text: "Match the following:",
        pairs: Array.from({ length: 4 }, () => ({ left: "", right: "" })),
      };
    case "mcq-correct-pair":
      return {
        ...question,
        pairs: Array.from({ length: 4 }, () => ({ left: "", right: "" })),
      };
    case "mcq-image":
      return {
        ...question,
        text: "Identify the image and choose the correct option.",
      };
    case "case":
      return {
        ...question,
        text: "Read the following passage and answer the questions that follow.",
        parts: ["1", "1", "2"].map((partMarks) => ({
          text: "",
          marks: partMarks,
        })),
      };
    case "map":
      return {
        ...question,
        text: "On the given outline map, locate and label the following:",
        places: blanks(2),
      };
    default:
      return question;
  }
}

export const defaultQuestions: QuestionsBySection = {
  history: [
    {
      ...createQuestion("mcq-statements", "1"),
      id: "sample",
      text: "Identify the facts about the town planning of harappan civilization",
      statements: [
        "The upper town was built on a raised ground.",
        "Most of the buildings were five or six storeyed.",
        "All the buildings were built of burnt bricks.",
        "The ruling class lived at lower town",
      ],
      options: ["P and Q", "R and S", "P and R", "Q and S"],
    },
  ],
};
