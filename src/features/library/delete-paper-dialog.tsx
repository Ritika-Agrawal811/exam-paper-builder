import { useEffect, useRef } from "react";

type DeletePaperDialogProps = {
  /** The paper's file name, as its row shows it. */
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Asks first, since a deleted paper cannot be brought back. */
export function DeletePaperDialog({
  name,
  onCancel,
  onConfirm,
}: DeletePaperDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Only rendered while asking, so it opens as soon as it appears.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-paper-title"
      // Escape closes a dialog by itself, so the state has to follow.
      onCancel={onCancel}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-foreground/10 bg-background text-foreground shadow-xl backdrop:bg-black/50"
    >
      <div className="space-y-4 p-5 sm:p-6">
        <h2 id="delete-paper-title" className="text-lg font-semibold break-all">
          Delete {name}?
        </h2>
        <p className="text-sm text-foreground/60">
          Its questions and settings will be erased from this browser, and its
          file deleted from saved-paper. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2 border-t border-foreground/10 pt-4">
          {/* First, so that it has the focus and Enter does no harm. */}
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-foreground/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete paper
          </button>
        </div>
      </div>
    </dialog>
  );
}
