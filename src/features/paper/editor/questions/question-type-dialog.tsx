import {
  AlignLeft,
  ArrowLeftRight,
  BookOpenText,
  ChevronDown,
  Image as ImageIcon,
  List,
  ListChecks,
  ListOrdered,
  MapPinned,
  PenLine,
  Scale,
  Split,
  Table2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useState, type RefObject } from "react";

import { questionGroups, type QuestionKind } from "@/features/paper/model/questions";

const icons: Record<QuestionKind, LucideIcon> = {
  "mcq-simple": ListChecks,
  "mcq-sequence": Table2,
  "mcq-statements": ListOrdered,
  "mcq-reasoning": Scale,
  "mcq-match": ArrowLeftRight,
  "mcq-correct-pair": ListChecks,
  "mcq-image": ImageIcon,
  vsa: PenLine,
  "vsa-choice": Split,
  sa: List,
  "sa-choice": Split,
  la: AlignLeft,
  "la-choice": Split,
  case: BookOpenText,
  map: MapPinned,
};

// One tint per group, in the order the groups are listed.
const tints = [
  "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  "bg-rose-500/10 text-rose-600 dark:text-rose-400",
];

type QuestionTypeDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  onSelect: (kind: QuestionKind) => void;
};

/** A native modal dialog, which handles focus and the Escape key itself. */
export function QuestionTypeDialog({ ref, onSelect }: QuestionTypeDialogProps) {
  const [selected, setSelected] = useState<QuestionKind | null>(null);

  function confirm() {
    if (!selected) return;
    ref.current?.close();
    onSelect(selected);
  }

  return (
    <dialog
      ref={ref}
      // Every way of closing starts the next visit with nothing selected.
      onClose={() => setSelected(null)}
      aria-labelledby="question-type-title"
      // Only clicks on the backdrop have the dialog itself as their target.
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-foreground/10 bg-background text-foreground shadow-xl backdrop:bg-black/50"
    >
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between pb-1">
          <h2 id="question-type-title" className="text-lg font-semibold">
            Choose a question type
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => ref.current?.close()}
            className="cursor-pointer rounded-md p-2 hover:bg-foreground/5"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        {questionGroups.map(({ heading, kinds }, groupIndex) => (
          <details
            key={heading}
            open
            className="group mt-3 border-t border-foreground/10 pt-3"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-md py-1 text-sm font-semibold text-foreground/60 hover:text-foreground [&::-webkit-details-marker]:hidden">
              {heading}
              <ChevronDown
                aria-hidden
                className="mr-2 size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {kinds.map(({ id, label }) => {
                const Icon = icons[id];

                return (
                  <li key={id}>
                    <button
                      type="button"
                      data-kind={id}
                      aria-pressed={selected === id}
                      onClick={() => setSelected(id)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-foreground/15 p-2.5 text-left text-sm font-medium transition-colors hover:border-foreground/30 hover:bg-foreground/5 aria-pressed:border-foreground aria-pressed:bg-foreground/5 aria-pressed:ring-1 aria-pressed:ring-foreground"
                    >
                      <span className={`rounded-md p-2 ${tints[groupIndex]}`}>
                        <Icon aria-hidden className="size-4" />
                      </span>
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}

        {/* Stays in view while the list scrolls. */}
        <div className="sticky bottom-0 mt-4 flex justify-end gap-2 border-t border-foreground/10 bg-background py-4">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="cursor-pointer rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-foreground/5"
          >
            Cancel
          </button>
          <button
            type="button"
            data-confirm
            disabled={!selected}
            onClick={confirm}
            className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add question
          </button>
        </div>
      </div>
    </dialog>
  );
}
