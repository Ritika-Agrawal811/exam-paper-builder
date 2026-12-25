export const questionTypes = [
  { id: "mcq", label: "Multiple choice (MCQ)", short: "MCQs" },
  { id: "vsa", label: "Very short answer (VSA)", short: "VSA" },
  { id: "sa", label: "Short answer (SA)", short: "SA" },
  { id: "la", label: "Long answer (LA)", short: "LAs" },
  { id: "cbq", label: "Case based (CBQ)", short: "CBQ" },
  { id: "map", label: "Map based", short: "" },
] as const;

export type QuestionTypeId = (typeof questionTypes)[number]["id"];

export type QuestionType = {
  enabled: boolean;
  marks: string;
  wordLimit: string;
};

export type Instructions = {
  totalQuestions: string;
  /** The id stays the same when a section is renamed or others are removed. */
  sections: {
    id: string;
    name: string;
    /** Planned number of questions and marks for each, where the format prints them. */
    questionCount?: string;
    marksEach?: string;
  }[];
  marksPerSection: string;
  types: Record<QuestionTypeId, QuestionType>;
  mapDetails: string;
  internalChoice: boolean;
  extraPoints: string[];
};

const type = (marks: string, wordLimit = "") => ({
  enabled: true,
  marks,
  wordLimit,
});

export const defaultInstructions: Instructions = {
  totalQuestions: "38",
  sections: [
    { id: "history", name: "History" },
    { id: "geography", name: "Geography" },
    { id: "political-science", name: "Political Science" },
    { id: "economics", name: "Economics" },
  ],
  marksPerSection: "20",
  types: {
    // No marks, so MCQs are listed per section without a line of their own.
    mcq: type(""),
    vsa: type("2", "40"),
    sa: type("3", "60"),
    la: type("5", "120"),
    cbq: type("4", "100"),
    map: type("5"),
  },
  mapDetails:
    "two parts- Q9. In Section A-History (2 marks) and Q19. In Section B-Geography (3 marks)",
  internalChoice: true,
  extraPoints: [],
};

const openings: Record<Exclude<QuestionTypeId, "cbq" | "map">, string> = {
  mcq: "Multiple Choice Questions (MCQ)",
  vsa: "Very Short Answer Type Questions (VSA)",
  sa: "Short Answer Type Questions (SA)",
  la: "Long answer type questions (LA)",
};

const numberWords = [
  "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
];

/** Joins as "A, B and C". */
function joinList(items: string[], conjunction = " and ") {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")}${conjunction}${items.at(-1)}`;
}

const marksText = (marks: string) =>
  `${marks} ${marks === "1" ? "mark" : "marks"}`;

/** Sections that have a name, each with its letter: A, B, C and so on. */
export function namedSections(sections: Instructions["sections"]) {
  return sections
    .map((section) => ({ ...section, name: section.name.trim() }))
    .filter(({ name }) => name)
    .map((section, index) => ({
      ...section,
      letter: String.fromCharCode(65 + index),
    }));
}

/** The bullet points printed on the paper. Blank fields leave their text out. */
export function buildInstructions(value: Instructions): string[] {
  const lines: string[] = [];
  const total = value.totalQuestions.trim();
  const perSection = value.marksPerSection.trim();

  if (total) {
    lines.push(
      `There are ${total} questions in the Question paper. All questions are compulsory.`,
    );
  }

  const sections = namedSections(value.sections).map(
    ({ letter, name }) => `${letter}-${name}`,
  );
  if (sections.length > 0) {
    const count = numberWords[sections.length - 1] ?? String(sections.length);
    const noun = sections.length === 1 ? "Section" : "Sections";
    lines.push(
      `The question paper has ${count} ${noun} – ${joinList(sections, sections.length > 2 ? ", and " : " and ")}.`,
    );
  }

  const listed = questionTypes
    .filter(({ id, short }) => short && value.types[id].enabled)
    .map(({ short }) => short);
  if (perSection && listed.length > 0) {
    lines.push(
      `Each Section is of ${perSection} Marks and has ${joinList(listed)}.`,
    );
  }

  for (const { id } of questionTypes) {
    const { enabled, marks, wordLimit } = value.types[id];
    if (!enabled || !marks.trim()) continue;

    if (id === "map") {
      const details = value.mapDetails.trim();
      lines.push(
        `The map-based questions, carry ${marksText(marks)}${details ? ` with ${details}` : ""}.`,
      );
      continue;
    }

    const limit = wordLimit.trim()
      ? ` Answers to each question should not exceed ${wordLimit} words.`
      : "";
    lines.push(
      id === "cbq"
        ? `There are case based questions (CBQ) with three sub questions and are of ${marksText(marks)} each.${limit}`
        : `${openings[id]}, carry ${marksText(marks)} each.${limit}`,
    );
  }

  if (value.internalChoice) {
    lines.push(
      "There is no overall choice in the question paper. However, an internal choice has been provided in few questions. Only one of the choices in such questions must be attempted.",
    );
  }

  return [...lines, ...value.extraPoints.map((p) => p.trim()).filter(Boolean)];
}

/**
 * The bullet points of a paper set out by type of question, saying which
 * numbers are in which section.
 */
export function buildSectionedInstructions(
  sections: {
    letter: string;
    name: string;
    firstNumber: number;
    count: number;
    marksEach?: string;
  }[],
  extraPoints: string[],
): string[] {
  const lines = ["All questions are compulsory."];

  if (sections.length > 0) {
    const count = numberWords[sections.length - 1] ?? String(sections.length);
    const noun = sections.length === 1 ? "section" : "sections";
    const letters = joinList(sections.map(({ letter }) => letter));
    lines.push(
      `The question paper has ${count.toLowerCase()} ${noun} – Section ${letters}.`,
    );
  }

  for (const { letter, name, firstNumber, count, marksEach } of sections) {
    const marks = marksEach?.trim();
    if (count === 0 || !marks) continue;

    lines.push(
      count === 1
        ? `Section ${letter}: ${name.replace(/s$/, "")} No. ${firstNumber} is of ${marksText(marks)}.`
        : `Section ${letter}: Question No. ${firstNumber} to ${firstNumber + count - 1} are ${name} of ${marksText(marks)} each.`,
    );
  }

  return [...lines, ...extraPoints.map((p) => p.trim()).filter(Boolean)];
}
