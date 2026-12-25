import { Archive, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { QuestionFields } from "@/features/paper/editor/questions/question-fields";
import { kindName, type Question } from "@/features/paper/model/questions";
import { IconButton } from "@/components/ui/icon-button";

type QuestionCardProps = {
  question: Question;
  number: number;
  /** Cards start collapsed unless this is set. */
  defaultOpen: boolean;
  onChange: (changes: Partial<Question>) => void;
  onArchive: () => void;
  onRemove: () => void;
};

export function QuestionCard({
  question,
  number,
  defaultOpen,
  onChange,
  onArchive,
  onRemove,
}: QuestionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const bodyId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  /** Opens the card and puts the cursor in the question. */
  function handleEdit() {
    // The form must be visible before anything in it can take focus.
    flushSync(() => setIsOpen(true));
    formRef.current?.querySelector("textarea")?.focus();
  }

  return (
    <div
      id={`question-${question.id}`}
      className="rounded-md border border-foreground/15 outline-blue-600 data-highlight:outline-2"
    >
      <div className="flex items-center gap-2 p-2">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={() => setIsOpen((open) => !open)}
          className="min-w-0 flex-1 cursor-pointer rounded-md p-2 text-left hover:bg-foreground/5"
        >
          <span className="block min-w-0">
            <span className="flex items-center gap-1 font-semibold">
              Question {number}
              <ChevronDown
                aria-hidden
                className={`size-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </span>
            <span className="block text-xs text-foreground/60">
              {kindName(question.kind)}
            </span>
            {/* Tells collapsed questions apart. */}
            {!isOpen && question.text && (
              <span className="mt-1 block truncate text-sm">
                {question.text}
              </span>
            )}
          </span>
        </button>
        <IconButton icon={Pencil} tooltip="Edit" onClick={handleEdit} />
        <IconButton icon={Archive} tooltip="Archive" onClick={onArchive} />
        <IconButton icon={Trash2} tooltip="Delete" onClick={onRemove} />
      </div>

      <form
        ref={formRef}
        id={bodyId}
        hidden={!isOpen}
        onSubmit={(event) => event.preventDefault()}
        className="border-t border-foreground/10 p-4"
      >
        <QuestionFields question={question} onChange={onChange} />
      </form>
    </div>
  );
}
