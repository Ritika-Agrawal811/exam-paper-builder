import { Plus, Trash2 } from "lucide-react";

import type { Instructions } from "@/features/paper/model/instructions";
import { ListField, stringList } from "@/components/ui/list-field";
import { TextField } from "@/components/ui/text-field";
import { createId } from "@/lib/id";

type SectionedInstructionsFormProps = {
  value: Instructions;
  onChange: (value: Instructions) => void;
  /** What "Reset to default" goes back to. */
  defaults: Instructions;
};

type Section = Instructions["sections"][number];

/** The plan of a paper set out by type of question. */
export function SectionedInstructionsForm({
  value,
  onChange,
  defaults,
}: SectionedInstructionsFormProps) {
  const set = (changes: Partial<Instructions>) =>
    onChange({ ...value, ...changes });
  const setSection = (index: number, changes: Partial<Section>) =>
    set({
      sections: value.sections.with(index, {
        ...value.sections[index],
        ...changes,
      }),
    });
  const count = { type: "number", min: 0, inputMode: "numeric" } as const;

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="mt-4 space-y-6"
    >
      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Sections</legend>
        <p className="mb-2 text-sm text-foreground/60">
          The instructions and each section&apos;s marks are written from these.
          Once a section has questions, they are counted instead.
        </p>
        <ul className="divide-y divide-foreground/10">
          {value.sections.map((section, index) => {
            const letter = String.fromCharCode(65 + index);

            return (
              <li
                key={section.id}
                className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 py-3 sm:grid-cols-[1fr_6rem_6rem_auto]"
              >
                <TextField
                  name={`${section.id}-name`}
                  label={`Section ${letter}`}
                  className="col-span-3 sm:col-span-1"
                  value={section.name}
                  onChange={(event) =>
                    setSection(index, { name: event.target.value })
                  }
                />
                <TextField
                  {...count}
                  name={`${section.id}-count`}
                  label="Questions"
                  value={section.questionCount ?? ""}
                  onChange={(event) =>
                    setSection(index, { questionCount: event.target.value })
                  }
                />
                <TextField
                  {...count}
                  name={`${section.id}-marks`}
                  label="Marks each"
                  value={section.marksEach ?? ""}
                  onChange={(event) =>
                    setSection(index, { marksEach: event.target.value })
                  }
                />
                <button
                  type="button"
                  aria-label={`Remove section ${letter}`}
                  onClick={() =>
                    set({ sections: value.sections.toSpliced(index, 1) })
                  }
                  className="cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() =>
            set({ sections: [...value.sections, { id: createId(), name: "" }] })
          }
          className="flex cursor-pointer items-center gap-1 rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5"
        >
          <Plus aria-hidden className="size-4" />
          Add section
        </button>
      </fieldset>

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
        onClick={() => onChange(defaults)}
        className="cursor-pointer text-sm underline"
      >
        Reset to default
      </button>
    </form>
  );
}
