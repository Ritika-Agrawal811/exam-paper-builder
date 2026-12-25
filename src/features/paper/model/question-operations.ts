import type {
  Question,
  QuestionsBySection,
} from "@/features/paper/model/questions";

export type ImportMode = "add" | "replace";

/** Adds imported questions, first archiving the old ones when replacing. */
export function importQuestions(
  all: QuestionsBySection,
  imported: QuestionsBySection,
  mode: ImportMode,
): QuestionsBySection {
  const next = { ...all };
  for (const [sectionId, added] of Object.entries(imported)) {
    const existing = next[sectionId] ?? [];
    // Replaced questions are archived, so they can be restored.
    const kept =
      mode === "replace"
        ? existing.map((question) => ({ ...question, archived: true }))
        : existing;
    next[sectionId] = [...kept, ...added];
  }
  return next;
}

export const setSectionQuestions = (
  all: QuestionsBySection,
  sectionId: string,
  questions: Question[],
): QuestionsBySection => ({ ...all, [sectionId]: questions });

export const restoreQuestion = (
  all: QuestionsBySection,
  sectionId: string,
  questionId: string,
) =>
  setSectionQuestions(
    all,
    sectionId,
    all[sectionId].map((question) =>
      question.id === questionId ? { ...question, archived: false } : question,
    ),
  );

export const removeQuestion = (
  all: QuestionsBySection,
  sectionId: string,
  questionId: string,
) =>
  setSectionQuestions(
    all,
    sectionId,
    all[sectionId].filter(({ id }) => id !== questionId),
  );
