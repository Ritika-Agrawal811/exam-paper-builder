import type { FormEvent, RefObject } from "react";

import { TextField } from "@/components/ui/text-field";
import {
  exams,
  formatFor,
  type CategoryId,
  type ExamClass,
  type ExamId,
} from "@/config/classes";
import type { PaperEntry } from "@/features/library/papers";
import { createId } from "@/lib/id";

type AddPaperDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  examClass: ExamClass;
  category: CategoryId;
  papers: PaperEntry[];
  onAdd: (paper: PaperEntry) => void;
};

export function AddPaperDialog({
  ref,
  examClass,
  category,
  papers,
  onAdd,
}: AddPaperDialogProps) {
  const examIds = examClass.exams.filter(
    (id) => exams[id].category === category,
  );
  const count = papers.filter(
    (paper) => exams[paper.examId].category === category,
  ).length;

  let next = count + 1;
  while (papers.some(({ name }) => name === `Unit Test ${next}`)) next++;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const examId = data.get("examId") as ExamId;
    const name = String(data.get("name")).trim();
    if (!name) return;

    onAdd({
      id: createId(),
      name,
      examId,
      // A unit test is known by its own name, such as "Unit Test 2".
      examName:
        category === "main"
          ? exams[examId].examName
          : formatFor(examClass, examId) === "main"
            ? `${name} (2026-27)`
            : `${name}: Session 2026-27`,
    });
    form.reset();
    ref.current?.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="add-paper-title"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-foreground/10 bg-background text-foreground shadow-xl backdrop:bg-black/50"
    >
      {/* Keyed, so the suggested name follows the list. */}
      <form
        key={`${category}-${count}`}
        onSubmit={handleSubmit}
        className="space-y-4 p-5 sm:p-6"
      >
        <h2 id="add-paper-title" className="text-lg font-semibold">
          Add paper – {examClass.title}
        </h2>

        <TextField
          name="name"
          label="Paper name"
          required
          // Spaces alone are not a name.
          pattern=".*\S.*"
          defaultValue={
            category === "unit" ? `Unit Test ${next}` : undefined
          }
          placeholder={category === "main" ? "Half Yearly – Set B" : undefined}
        />

        {examIds.length > 1 ? (
          <fieldset className="flex gap-4 text-sm">
            <legend className="mb-2 font-medium">Exam</legend>
            {examIds.map((id, index) => (
              <label key={id} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="examId"
                  value={id}
                  defaultChecked={index === 0}
                  className="accent-foreground"
                />
                {exams[id].title}
              </label>
            ))}
          </fieldset>
        ) : (
          <input type="hidden" name="examId" value={examIds[0]} />
        )}

        <div className="flex justify-end gap-2 border-t border-foreground/10 pt-4">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="cursor-pointer rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-foreground/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            Add paper
          </button>
        </div>
      </form>
    </dialog>
  );
}
