import { useState } from "react";

import {
  buildInstructions,
  buildSectionedInstructions,
  namedSections,
} from "@/features/paper/model/instructions";
import type { PaperFormat } from "@/features/paper/model/formats";
import type { PaperData } from "@/features/paper/model/paper";
import { defaultPaperStyle } from "@/features/paper/model/paper-style";
import { useSavedState } from "@/lib/saved-state";

/**
 * One paper's saved work and what is derived from it. Every paper needs its own
 * storage key.
 */
export function usePaper(
  storageKey: string,
  classNumeral: string,
  examName: string,
  format: PaperFormat,
) {
  // Held, because useSavedState compares against this very object.
  const [newLetterhead] = useState(() => ({ ...format.letterhead, examName }));
  const [paperStyle, setPaperStyle] = useSavedState(
    `${storageKey}:style`,
    defaultPaperStyle,
  );
  const [letterhead, setLetterhead] = useSavedState(
    `${storageKey}:letterhead`,
    newLetterhead,
  );
  const [instructions, setInstructions] = useSavedState(
    `${storageKey}:instructions`,
    format.instructions,
  );
  const [questions, setQuestions] = useSavedState(
    `${storageKey}:questions`,
    format.questions,
  );

  // Archived questions are not printed, so they take no number.
  const printed = (id: string) =>
    (questions[id] ?? []).filter((question) => !question.archived);

  const { layout } = format;

  // A sectioned paper announces its numbering, so an unfilled section holds the
  // numbers planned for it.
  const counted = namedSections(instructions.sections).map((section) => ({
    ...section,
    questions: printed(section.id),
    count:
      printed(section.id).length ||
      (layout === "sectioned" ? Number(section.questionCount) || 0 : 0),
  }));

  // Question numbers run on from one section to the next.
  const sections = counted.map((section, index) => ({
    ...section,
    firstNumber: counted
      .slice(0, index)
      .reduce((total, { count }) => total + count, 1),
  }));

  const archived = sections
    .map(({ id, letter, name }) => ({
      id,
      letter,
      name,
      questions: (questions[id] ?? []).filter((question) => question.archived),
    }))
    .filter((group) => group.questions.length > 0);

  // Shared by the preview and both downloads, so they always agree.
  const paper: PaperData = {
    letterhead,
    classNumeral,
    layout,
    instructions:
      layout === "table"
        ? buildInstructions(instructions)
        : buildSectionedInstructions(sections, instructions.extraPoints),
    paperStyle,
    sections,
  };

  return {
    paper,
    archived,
    paperStyle,
    setPaperStyle,
    letterhead,
    setLetterhead,
    instructions,
    setInstructions,
    questions,
    setQuestions,
  };
}
