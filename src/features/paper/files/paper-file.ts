import type { ExamId } from "@/config/classes";
import type { Instructions } from "@/features/paper/model/instructions";
import type { Letterhead } from "@/features/paper/model/letterhead";
import type { PaperStyle } from "@/features/paper/model/paper-style";
import type { QuestionsBySection } from "@/features/paper/model/questions";

/** Everything that can be edited in a paper. */
export type PaperContent = {
  letterhead: Letterhead;
  instructions: Instructions;
  questions: QuestionsBySection;
  style: PaperStyle;
  /** Empty while the paper has its usual file name. */
  fileName: string;
};

/** Which paper a file holds, and what is needed to list it. */
export type PaperIdentity = {
  classId: string;
  paperId: string;
  examId: ExamId;
  name: string;
  examName: string;
};

/** A paper as written to saved-paper/. */
export type PaperFile = PaperIdentity & {
  version: 1;
  savedAt: string;
  content: PaperContent;
};

/** A file that was read, with its name without ".json". */
export type StoredPaperFile = PaperFile & { storedAs: string };

/** Short stand-in for some content, to tell whether it has changed. */
export function fingerprint(content: PaperContent) {
  const { letterhead, instructions, questions, style, fileName } = content;
  const text = JSON.stringify([
    letterhead,
    instructions,
    questions,
    style,
    fileName,
  ]);

  let hash = 5381;
  for (let index = 0; index < text.length; index++) {
    hash = (hash * 33) ^ text.charCodeAt(index);
  }
  return `${text.length}-${(hash >>> 0).toString(36)}`;
}
