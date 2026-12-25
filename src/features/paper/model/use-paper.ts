import { useState } from "react";

import {
  buildInstructions,
  defaultInstructions,
  namedSections,
} from "@/features/paper/model/instructions";
import { defaultLetterhead } from "@/features/paper/model/letterhead";
import type { PaperData } from "@/features/paper/model/paper";
import { defaultPaperStyle } from "@/features/paper/model/paper-style";
import { defaultQuestions } from "@/features/paper/model/questions";
import { useSavedState } from "@/lib/saved-state";

/**
 * One paper's saved work and what is derived from it. Every paper needs its own
 * storage key.
 */
export function usePaper(
  storageKey: string,
  classNumeral: string,
  examName: string,
) {
  // Held, because useSavedState compares against this very object.
  const [newLetterhead] = useState(() => ({ ...defaultLetterhead, examName }));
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
    defaultInstructions,
  );
  const [questions, setQuestions] = useSavedState(
    `${storageKey}:questions`,
    defaultQuestions,
  );

  // Archived questions are not printed, so they take no number.
  const printed = (id: string) =>
    (questions[id] ?? []).filter((question) => !question.archived);

  // Question numbers run on from one section to the next.
  const sections = namedSections(instructions.sections).map(
    (section, index, all) => ({
      ...section,
      questions: printed(section.id),
      firstNumber: all
        .slice(0, index)
        .reduce((total, { id }) => total + printed(id).length, 1),
    }),
  );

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
    instructions: buildInstructions(instructions),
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
