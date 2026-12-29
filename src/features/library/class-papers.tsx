import { Plus } from "lucide-react";
import { useRef, useState } from "react";

import {
  exams,
  formatFor,
  type CategoryId,
  type ExamClass,
} from "@/config/classes";
import { AddPaperDialog } from "@/features/library/add-paper-dialog";
import { DeletePaperDialog } from "@/features/library/delete-paper-dialog";
import { PaperRow } from "@/features/library/paper-row";
import {
  defaultFileName,
  paperListKey,
  paperStorageKey,
  startingPapers,
  toEntry,
} from "@/features/library/papers";
import { deletePaperFiles } from "@/features/paper/files/actions";
import { paperSavedKeys } from "@/features/paper/files/draft";
import { usePaperFiles } from "@/features/paper/files/use-paper-files";
import { paperFormats } from "@/features/paper/model/formats";
import { removeSaved, useSavedState, useSaveFailed } from "@/lib/saved-state";

type ClassPapersProps = {
  examClass: ExamClass;
  category: CategoryId;
};

/** The table of one class's papers of one kind. */
export function ClassPapers({ examClass, category }: ClassPapersProps) {
  const [starting] = useState(() => startingPapers(examClass));
  const [papers, setPapers] = useSavedState(
    paperListKey(examClass.id),
    starting,
  );
  const saveFailed = useSaveFailed();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(
    null,
  );

  const { files, failed, reload } = usePaperFiles(examClass.id);
  const [deleteFailed, setDeleteFailed] = useState(false);

  // Papers saved from another browser are listed too.
  const listed = [
    ...papers,
    ...(files ?? [])
      .filter((file) => !papers.some(({ id }) => id === file.paperId))
      .map(toEntry),
  ];
  const shown = listed.filter(
    (paper) => exams[paper.examId].category === category,
  );

  async function deletePaper(id: string) {
    setDeleting(null);
    setDeleteFailed(false);
    try {
      // The file first: if it stays, the paper must stay too.
      await deletePaperFiles(examClass.id, id);
    } catch (error) {
      console.error(error);
      setDeleteFailed(true);
      return;
    }
    removeSaved(paperSavedKeys(paperStorageKey(examClass.id, id)));
    setPapers((all) => all.filter((paper) => paper.id !== id));
    await reload();
  }

  return (
    <div id="paper-table" role="tabpanel" className="mt-4">
      <div className="flex justify-end">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialogRef.current?.showModal()}
          className="flex cursor-pointer items-center gap-1 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background"
        >
          <Plus aria-hidden className="size-4" />
          Add paper
        </button>
      </div>

      {saveFailed && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          The list could not be saved, so a refresh will lose this change.
        </p>
      )}

      {failed && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          The saved files could not be read.
        </p>
      )}
      {deleteFailed && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          The paper could not be deleted.
        </p>
      )}

      <div className="mt-3 overflow-x-auto rounded-lg border border-foreground/10">
        <table className="w-full text-sm">
          <thead className="bg-foreground/5 text-foreground/60">
            <tr>
              {["Paper", "Subject", "Set", "Questions", "Marks"].map((title) => (
                <th key={title} className="px-2 py-2 text-left font-medium sm:px-4">
                  {title}
                </th>
              ))}
              <th>
                <span className="sr-only">Delete</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/10">
            {shown.map((paper) => (
              <PaperRow
                key={paper.id}
                defaultName={defaultFileName(examClass.title, paper.name)}
                examName={paper.examName}
                format={paperFormats[formatFor(examClass, paper.examId)]}
                href={`/class/${examClass.id}/${paper.id}`}
                storageKey={paperStorageKey(examClass.id, paper.id)}
                file={files?.find((file) => file.paperId === paper.id) ?? null}
                onDelete={(name) => setDeleting({ id: paper.id, name })}
              />
            ))}
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-foreground/60"
                >
                  No papers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {deleting && (
        <DeletePaperDialog
          name={deleting.name}
          onCancel={() => setDeleting(null)}
          onConfirm={() => void deletePaper(deleting.id)}
        />
      )}

      <AddPaperDialog
        ref={dialogRef}
        examClass={examClass}
        category={category}
        papers={listed}
        onAdd={(paper) => setPapers((all) => [...all, paper])}
      />
    </div>
  );
}
