import { Plus } from "lucide-react";
import { useRef, useState } from "react";

import type { Instructions } from "@/features/paper/model/instructions";
import { QuestionCard } from "@/features/paper/editor/questions/question-card";
import { QuestionTypeDialog } from "@/features/paper/editor/questions/question-type-dialog";
import {
  createQuestion,
  questionGroups,
  type Question,
  type QuestionKind,
} from "@/features/paper/model/questions";

type QuestionsFormProps = {
  questions: Question[];
  /** The paper's number for this section's first question. */
  firstNumber: number;
  /** Marks per question type, from General Instructions. */
  types: Instructions["types"];
  onChange: (questions: Question[]) => void;
  onPreview: (questionId: string) => void;
};

export function QuestionsForm({
  questions,
  firstNumber,
  types,
  onChange,
  onPreview,
}: QuestionsFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // A question that was just added opens, ready to be filled in.
  const [addedId, setAddedId] = useState<string | null>(null);

  const active = questions.filter((question) => !question.archived);

  const update = (id: string, changes: Partial<Question>) =>
    onChange(
      questions.map((question) =>
        question.id === id ? { ...question, ...changes } : question,
      ),
    );
  const remove = (id: string) =>
    onChange(questions.filter((question) => question.id !== id));

  function addQuestion(kind: QuestionKind) {
    const { type } = questionGroups
      .flatMap((group) => [...group.kinds])
      .find(({ id }) => id === kind)!;
    const question = createQuestion(kind, types[type].marks || "1");
    setAddedId(question.id);
    onChange([...questions, question]);
  }

  return (
    <div className="mt-4 space-y-4">
      {active.map((question, index) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={firstNumber + index}
          defaultOpen={question.id === addedId}
          onChange={(changes) => update(question.id, changes)}
          onPreview={() => onPreview(question.id)}
          onArchive={() => update(question.id, { archived: true })}
          onRemove={() => remove(question.id)}
        />
      ))}

      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="flex cursor-pointer items-center gap-1 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background"
      >
        <Plus aria-hidden className="size-4" />
        Add question
      </button>
      <QuestionTypeDialog ref={dialogRef} onSelect={addQuestion} />
    </div>
  );
}
