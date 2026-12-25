"use client";

import { formatFor, type ExamClass } from "@/config/classes";
import {
  defaultFileName,
  paperListKey,
  paperStorageKey,
  startingPapers,
  type PaperEntry,
} from "@/features/library/papers";
import { paperFormats } from "@/features/paper/model/formats";
import { PaperWorkspace } from "@/features/paper/workspace/paper-workspace";
import { useIsBrowser, useStoredText } from "@/lib/saved-state";

type SavedPaperProps = {
  examClass: ExamClass;
  paperId: string;
};

/** Finds a paper in the browser's list and opens it. */
export function SavedPaper({ examClass, paperId }: SavedPaperProps) {
  const isBrowser = useIsBrowser();
  const saved = useStoredText(paperListKey(examClass.id));

  if (!isBrowser) {
    return <p className="mt-4 text-sm text-foreground/60">Loading your paper…</p>;
  }

  let papers = startingPapers(examClass);
  try {
    if (saved) papers = JSON.parse(saved) as PaperEntry[];
  } catch {
    // An unreadable list leaves the starting papers.
  }
  const paper = papers.find(({ id }) => id === paperId);

  if (!paper) {
    return (
      <p className="mt-4 text-foreground/60">
        This paper is not in this browser&apos;s list.
      </p>
    );
  }

  const storageKey = paperStorageKey(examClass.id, paper.id);

  return (
    <>
      <h1 className="mt-4 mb-1 text-2xl font-bold tracking-tight sm:text-3xl">
        {examClass.title} – {paper.name}
      </h1>
      {/* The key resets tab and menu state when switching between papers. */}
      <PaperWorkspace
        key={storageKey}
        storageKey={storageKey}
        classId={examClass.id}
        classNumeral={examClass.numeral}
        examName={paper.examName}
        format={paperFormats[formatFor(examClass, paper.examId)]}
        defaultFileName={defaultFileName(examClass.title, paper.name)}
      />
    </>
  );
}
