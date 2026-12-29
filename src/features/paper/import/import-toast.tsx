import { CircleCheck, X } from "lucide-react";
import { useEffect } from "react";

const VISIBLE_MS = 6000;

type ImportToastProps = {
  /** Empty while there is nothing to say. */
  message: string;
  onClose: () => void;
};

/** Confirms an import from a corner of the page, then goes away by itself. */
export function ImportToast({ message, onClose }: ImportToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  // The live region stays, so that screen readers hear what appears in it.
  return (
    <div role="status" className="fixed right-4 bottom-4 left-4 z-20 sm:left-auto">
      {message && (
        <div className="flex items-start gap-3 rounded-lg border border-foreground/10 bg-background p-4 text-sm shadow-xl sm:max-w-sm">
          <CircleCheck aria-hidden className="size-5 shrink-0 text-green-600" />
          <p className="font-medium">{message}</p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onClose}
            className="-m-1 cursor-pointer rounded-md p-1 hover:bg-foreground/5"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
