"use client";

import { formatFor, type ExamClass } from "@/config/classes";
import {
  defaultFileName,
  paperListKey,
  paperStorageKey,
  startingPapers,
  toEntry,
  type PaperEntry,
} from "@/features/library/papers";
import { usePaperFiles } from "@/features/paper/files/use-paper-files";
import { paperFormats } from "@/features/paper/model/formats";
import { PaperWorkspace } from "@/features/paper/workspace/paper-workspace";
import { useIsBrowser, useStoredText } from "@/lib/saved-state";

type SavedPaperProps = {
  examClass: ExamClass;
  paperId: string;
};

/** Finds a paper in the browser's list or the saved files, and opens it. */
export function SavedPaper({ examClass, paperId }: SavedPaperProps) {
  const isBrowser = useIsBrowser();
  const saved = useStoredText(paperListKey(examClass.id));
  const { files, failed } = usePaperFiles(examClass.id);

  if (!isBrowser || !files) {
    return <p className="mt-4 text-sm text-foreground/60">Loading your paper…</p>;
  }

  let papers = startingPapers(examClass);
  try {
    if (saved) papers = JSON.parse(saved) as PaperEntry[];
  } catch {
    // An unreadable list leaves the starting papers.
  }
  const file = files.find((found) => found.paperId === paperId) ?? null;
  const paper =
    papers.find(({ id }) => id === paperId) ?? (file && toEntry(file));

  if (!paper) {
    return (
      <p className="mt-4 text-foreground/60">
        This paper is not in your list or in the saved files.
      </p>
    );
  }

  const storageKey = paperStorageKey(examClass.id, paper.id);

  return (
    <>
      <h1 className="mt-4 mb-1 text-2xl font-bold tracking-tight sm:text-3xl">
        {examClass.title} – {paper.name}
      </h1>
      {failed && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          The saved files could not be read. You are seeing this browser&apos;s
          copy.
        </p>
      )}
      {/* The key resets tab and menu state when switching between papers. */}
      <PaperWorkspace
        key={storageKey}
        storageKey={storageKey}
        identity={{
          classId: examClass.id,
          paperId: paper.id,
          examId: paper.examId,
          name: paper.name,
          examName: paper.examName,
        }}
        file={file}
        classNumeral={examClass.numeral}
        format={paperFormats[formatFor(examClass, paper.examId)]}
        defaultFileName={defaultFileName(examClass.title, paper.name)}
      />
    </>
  );
}
