import {
  defaultInstructions,
  questionTypes,
  type Instructions,
  type QuestionType,
  type QuestionTypeId,
} from "@/features/paper/model/instructions";
import { ListField, stringList } from "@/components/ui/list-field";
import { TextField } from "@/components/ui/text-field";
import { createId } from "@/lib/id";

type InstructionsFormProps = {
  value: Instructions;
  onChange: (value: Instructions) => void;
};

export function InstructionsForm({ value, onChange }: InstructionsFormProps) {
  function set(changes: Partial<Instructions>) {
    onChange({ ...value, ...changes });
  }

  function setType(id: QuestionTypeId, changes: Partial<QuestionType>) {
    set({ types: { ...value.types, [id]: { ...value.types[id], ...changes } } });
  }

  const count = { type: "number", min: 0, inputMode: "numeric" } as const;

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="mt-4 space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          {...count}
          name="totalQuestions"
          label="Total questions"
          value={value.totalQuestions}
          onChange={(event) => set({ totalQuestions: event.target.value })}
        />
        <TextField
          {...count}
          name="marksPerSection"
          label="Marks per section"
          value={value.marksPerSection}
          onChange={(event) => set({ marksPerSection: event.target.value })}
        />
      </div>

      <ListField
        legend="Sections"
        itemLabel={(index) => String.fromCharCode(65 + index)}
        addLabel="Add section"
        items={value.sections.map(({ id, name }) => ({ key: id, value: name }))}
        onAdd={() =>
          set({ sections: [...value.sections, { id: createId(), name: "" }] })
        }
        onEdit={(index, name) =>
          set({
            sections: value.sections.with(index, {
              ...value.sections[index],
              name,
            }),
          })
        }
        onRemove={(index) =>
          set({ sections: value.sections.toSpliced(index, 1) })
        }
      />

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Question types</legend>
        <ul className="divide-y divide-foreground/10">
          {questionTypes.map(({ id, label }) => {
            const item = value.types[id];

            return (
              <li
                key={id}
                className="grid grid-cols-2 items-end gap-3 py-3 sm:grid-cols-[1fr_7rem_7rem]"
              >
                <label className="col-span-2 flex items-center gap-2 self-center text-sm font-medium sm:col-span-1">
                  <input
                    type="checkbox"
                    name={id}
                    checked={item.enabled}
                    onChange={(event) =>
                      setType(id, { enabled: event.target.checked })
                    }
                    className="size-4 accent-foreground"
                  />
                  {label}
                </label>
                <TextField
                  {...count}
                  name={`${id}-marks`}
                  label="Marks"
                  disabled={!item.enabled}
                  value={item.marks}
                  onChange={(event) =>
                    setType(id, { marks: event.target.value })
                  }
                />
                {id !== "map" && (
                  <TextField
                    {...count}
                    name={`${id}-words`}
                    label="Word limit"
                    disabled={!item.enabled}
                    value={item.wordLimit}
                    onChange={(event) =>
                      setType(id, { wordLimit: event.target.value })
                    }
                  />
                )}
                {id === "map" && item.enabled && (
                  <TextField
                    name="mapDetails"
                    label="Map question details"
                    className="col-span-2 sm:col-span-3"
                    value={value.mapDetails}
                    onChange={(event) =>
                      set({ mapDetails: event.target.value })
                    }
                  />
                )}
              </li>
            );
          })}
        </ul>
      </fieldset>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="internalChoice"
          checked={value.internalChoice}
          onChange={(event) => set({ internalChoice: event.target.checked })}
          className="size-4 accent-foreground"
        />
        Mention internal choice in some questions
      </label>

      <ListField
        legend="Extra points"
        itemLabel={(index) => String(index + 1)}
        addLabel="Add point"
        {...stringList(value.extraPoints, (extraPoints) =>
          set({ extraPoints }),
        )}
      />

      <button
        type="button"
        onClick={() => onChange(defaultInstructions)}
        className="cursor-pointer text-sm underline"
      >
        Reset to default
      </button>
    </form>
  );
}
