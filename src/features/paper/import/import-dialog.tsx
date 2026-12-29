import { Download, Upload, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { FileDropZone } from "@/features/paper/import/file-drop-zone";
import { ImportModePicker } from "@/features/paper/import/import-mode-picker";
import { ImportSummary } from "@/features/paper/import/import-summary";
import { ImportToast } from "@/features/paper/import/import-toast";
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
  const [toast, setToast] = useState("");
  const closeToast = useCallback(() => setToast(""), []);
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

    const result = parseImport(await file.text(), sections, types);
    setSelection({ name: file.name, result });
  }

  const result = selection?.result;
  const ready = result && "questions" in result ? result : null;
  const errors = result && "errors" in result ? result.errors : [];
  const total = ready?.summary.reduce((sum, { count }) => sum + count, 0) ?? 0;

  function confirm() {
    if (!ready) return;
    onImport(ready.questions, mode);
    setToast(
      `Imported ${countText(total)}. Upload any pictures or maps on their question cards.`,
    );
    // Closing also clears the file, so it cannot be added twice.
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setToast("");
          dialogRef.current?.showModal();
        }}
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
        <div className="space-y-4 px-5 pt-5 sm:px-6 sm:pt-6">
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
            {ready && <ImportSummary summary={ready.summary} />}
          </div>

          {/* Stays in view, so the reason Import is off is never scrolled away. */}
          <div className="sticky bottom-0 -mx-1 space-y-3 px-1 border-t border-foreground/10 bg-background py-4">
            <div role="status" className="text-sm">
              {errors.length > 0 ? (
                <div className="max-h-32 overflow-y-auto text-red-600">
                  <p className="font-medium">
                    Nothing can be imported until this is fixed:
                  </p>
                  <ul className="list-disc pl-5">
                    {errors.slice(0, MAX_ERRORS).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                  {errors.length > MAX_ERRORS && (
                    <p>…and {errors.length - MAX_ERRORS} more.</p>
                  )}
                </div>
              ) : (
                !selection && (
                  <p className="text-foreground/60">
                    Choose a JSON file to turn on the button.
                  </p>
                )
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="cursor-pointer rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-foreground/5"
              >
                Cancel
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
        </div>
      </dialog>

      <ImportToast message={toast} onClose={closeToast} />
    </>
  );
}
