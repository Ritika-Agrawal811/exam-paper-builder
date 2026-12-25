import { Plus, Trash2 } from "lucide-react";

import { ListField, stringList } from "@/components/ui/list-field";
import {
  isMarkedByParts,
  optionLabel,
  optionsPerRowChoices,
  questionMarks,
  romanLabel,
  statementLabel,
  type Question,
} from "@/features/paper/model/questions";
import { ImageField } from "@/components/ui/image-field";
import { inputClass, TextField } from "@/components/ui/text-field";

type QuestionFieldsProps = {
  question: Question;
  onChange: (changes: Partial<Question>) => void;
};

function TextArea({
  label,
  name,
  value,
  rows = 2,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <textarea
        name={name}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

const addButtonClass =
  "flex cursor-pointer items-center gap-1 rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5";

/** The inputs that apply to this kind of question. */
export function QuestionFields({ question, onChange }: QuestionFieldsProps) {
  const { kind, pairs, parts } = question;

  return (
    <div className="space-y-4">
      <TextArea
        name="text"
        label={kind === "case" ? "Instruction" : "Question"}
        value={question.text}
        onChange={(text) => onChange({ text })}
      />

      {kind.endsWith("-choice") && (
        <TextArea
          name="alternative"
          label="OR question"
          value={question.alternative}
          onChange={(alternative) => onChange({ alternative })}
        />
      )}

      {kind === "mcq-reasoning" && (
        <>
          <TextArea
            name="assertion"
            label="Assertion (A)"
            value={question.assertion}
            onChange={(assertion) => onChange({ assertion })}
          />
          <TextArea
            name="reason"
            label="Reason (R)"
            value={question.reason}
            onChange={(reason) => onChange({ reason })}
          />
        </>
      )}

      {kind === "mcq-statements" && (
        <ListField
          legend="Statements"
          itemLabel={statementLabel}
          addLabel="Add statement"
          {...stringList(question.statements, (statements) =>
            onChange({ statements }),
          )}
        />
      )}

      {kind === "mcq-match" && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold">
            Columns to match
          </legend>
          {pairs.map((pair, index) => (
            <div key={index} className="flex items-center gap-2">
              {(["left", "right"] as const).map((side) => (
                <input
                  key={side}
                  name={`pair-${side}`}
                  aria-label={`Column ${side === "left" ? "A" : "B"}, row ${index + 1}`}
                  placeholder={
                    side === "left"
                      ? `Column A ${romanLabel(index)}`
                      : `Column B ${optionLabel(index)}`
                  }
                  value={pair[side]}
                  onChange={(event) =>
                    onChange({
                      pairs: pairs.with(index, {
                        ...pair,
                        [side]: event.target.value,
                      }),
                    })
                  }
                  className={inputClass}
                />
              ))}
              <button
                type="button"
                aria-label={`Remove row ${index + 1}`}
                onClick={() => onChange({ pairs: pairs.toSpliced(index, 1) })}
                className="cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-foreground/5"
              >
                <Trash2 aria-hidden className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({ pairs: [...pairs, { left: "", right: "" }] })
            }
            className={addButtonClass}
          >
            <Plus aria-hidden className="size-4" />
            Add row
          </button>
        </fieldset>
      )}

      {(kind === "mcq-image" || kind === "map") && (
        <ImageField
          label={kind === "map" ? "Outline map" : "Image"}
          value={question.image}
          onChange={(image) => onChange({ image })}
        />
      )}

      {kind.startsWith("mcq") && (
        <ListField
          legend="Options"
          itemLabel={optionLabel}
          addLabel="Add option"
          {...stringList(question.options, (options) => onChange({ options }))}
        />
      )}

      {kind.startsWith("mcq") && (
        <fieldset className="flex items-center gap-2">
          <legend className="float-left mr-3 text-sm font-medium">
            Options per row
          </legend>
          {optionsPerRowChoices.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={(question.optionsPerRow ?? 1) === count}
              onClick={() => onChange({ optionsPerRow: count })}
              className="cursor-pointer rounded-md border border-foreground/20 px-3 py-1 text-sm hover:bg-foreground/5 aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {count}
            </button>
          ))}
        </fieldset>
      )}

      {kind === "map" && (
        <ListField
          legend="Places to mark"
          itemLabel={romanLabel}
          addLabel="Add place"
          {...stringList(question.places, (places) => onChange({ places }))}
        />
      )}

      {kind === "case" && (
          <TextArea
            name="passage"
            label="Passage"
            rows={6}
            value={question.passage}
            onChange={(passage) => onChange({ passage })}
          />
      )}

      {(kind === "case" || kind === "map") && (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold">
              {kind === "map" ? "Sub questions (optional)" : "Sub questions"}
            </legend>
            {parts.map((part, index) => (
              <div key={index} className="flex items-end gap-2">
                {(["text", "marks"] as const).map((field) => (
                  <TextField
                    key={field}
                    name={`part-${field}`}
                    label={
                      field === "text"
                        ? `Sub question ${romanLabel(question.places.filter((place) => place.trim()).length + index)}`
                        : "Marks"
                    }
                    type={field === "marks" ? "number" : "text"}
                    min={0}
                    className={field === "text" ? "flex-1" : "w-20"}
                    value={part[field]}
                    onChange={(event) =>
                      onChange({
                        parts: parts.with(index, {
                          ...part,
                          [field]: event.target.value,
                        }),
                      })
                    }
                  />
                ))}
                <button
                  type="button"
                  aria-label={`Remove sub question ${index + 1}`}
                  onClick={() => onChange({ parts: parts.toSpliced(index, 1) })}
                  className="cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-foreground/5"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({ parts: [...parts, { text: "", marks: "1" }] })
              }
              className={addButtonClass}
            >
              <Plus aria-hidden className="size-4" />
              Add sub question
            </button>
          </fieldset>
      )}

      {isMarkedByParts(question) ? (
        <p className="text-sm font-medium">
          Total marks: {questionMarks(question) || 0}
        </p>
      ) : (
        <TextField
          type="number"
          min={0}
          name="marks"
          label="Marks"
          className="w-28"
          value={question.marks}
          onChange={(event) => onChange({ marks: event.target.value })}
        />
      )}
    </div>
  );
}
