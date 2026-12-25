import { Download, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

import { FileDropZone } from "@/features/paper/import/file-drop-zone";
import { ImportModePicker } from "@/features/paper/import/import-mode-picker";
import { ImportSummary } from "@/features/paper/import/import-summary";
import type { ImportMode } from "@/features/paper/model/question-operations";
import {
  parseImport,
  type ImportResult,
} from "@/features/paper/import/parse-import";
import { buildImportTemplate } from "@/features/paper/import/import-template";
import type { Instructions } from "@/features/paper/model/instructions";
import type { QuestionsBySection } from "@/features/paper/model/questions";

type ImportDialogProps = {
  classId: string;
  sections: { id: string; name: string }[];
  /** Marks per question type, for questions that give none. */
  types: Instructions["types"];
  onImport: (questions: QuestionsBySection, mode: ImportMode) => void;
};

const countText = (count: number) =>
  `${count} ${count === 1 ? "question" : "questions"}`;

type Selection = { name: string; result: ImportResult };

const MAX_ERRORS = 8;

export function ImportDialog({
  classId,
  sections,
  types,
  onImport,
}: ImportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const [mode, setMode] = useState<ImportMode>("add");

  function downloadTemplate() {
    const template = buildImportTemplate(sections.map(({ name }) => name));
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(template, null, 2)], {
        type: "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `class-${classId}-questions-template.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function selectFile(file: File | undefined) {
    if (!file) return;

    setAddedCount(0);
    const result = parseImport(await file.text(), sections, types);
    setSelection({ name: file.name, result });
  }

  const result = selection?.result;
  const ready = result && "questions" in result ? result : null;
  const total = ready?.summary.reduce((sum, { count }) => sum + count, 0) ?? 0;

  function confirm() {
    if (!ready) return;
    onImport(ready.questions, mode);
    // Cleared, so the same file cannot be added twice by a second click.
    setSelection(null);
    setAddedCount(total);
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="flex cursor-pointer items-center gap-2 rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5"
      >
        <Upload aria-hidden className="size-4" />
        Import Questions
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="import-title"
        onClose={() => {
          setSelection(null);
          setAddedCount(0);
          setMode("add");
        }}
        // Only clicks on the backdrop have the dialog itself as their target.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        // A file dropped beside the drop area must not replace the page.
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl border border-foreground/10 bg-background text-foreground shadow-xl backdrop:bg-black/50"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 id="import-title" className="text-lg font-semibold">
              Import Questions
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
              className="cursor-pointer rounded-md p-2 hover:bg-foreground/5"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={downloadTemplate}
            className="flex cursor-pointer items-center gap-2 text-sm font-medium underline"
          >
            <Download aria-hidden className="size-4" />
            Download JSON template
          </button>

          <FileDropZone
            selected={
              selection && { name: selection.name, isValid: ready !== null }
            }
            onFile={(file) => void selectFile(file)}
          />

          <ImportModePicker value={mode} onChange={setMode} />

          <div role="status" className="text-sm">
            {addedCount > 0 && (
              <p className="font-medium">
                Imported {countText(addedCount)}. Upload any pictures or maps on their question cards.
              </p>
            )}
            {selection && (
              <>
                {"errors" in selection.result ? (
                  <div className="text-red-600">
                    <p>Nothing can be imported until this is fixed:</p>
                    <ul className="list-disc pl-5">
                      {selection.result.errors
                        .slice(0, MAX_ERRORS)
                        .map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                    </ul>
                    {selection.result.errors.length > MAX_ERRORS && (
                      <p>
                        …and {selection.result.errors.length - MAX_ERRORS} more.
                      </p>
                    )}
                  </div>
                ) : (
                  <ImportSummary summary={selection.result.summary} />
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-foreground/10 pt-4">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cursor-pointer rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-foreground/5"
            >
              {addedCount > 0 ? "Done" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={!ready}
              onClick={confirm}
              className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-40"
            >
              {mode === "replace" ? "Replace" : "Import"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
