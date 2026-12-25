import type { ImportMode } from "@/features/paper/model/question-operations";

const modes = [
  {
    id: "add",
    label: "Add",
    hint: "Keep current questions and add these after them.",
  },
  {
    id: "replace",
    label: "Replace",
    hint: "Archive current questions in the file's sections.",
  },
] as const;

type ImportModePickerProps = {
  value: ImportMode;
  onChange: (value: ImportMode) => void;
};

export function ImportModePicker({ value, onChange }: ImportModePickerProps) {
  return (
    <fieldset className="text-sm">
      <legend className="mb-2 font-medium">When importing</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {modes.map(({ id, label, hint }) => (
          <label
            key={id}
            className="flex cursor-pointer items-start gap-2 rounded-lg border border-foreground/20 p-3 hover:bg-foreground/5 has-checked:border-foreground has-checked:bg-foreground/5 has-checked:ring-1 has-checked:ring-foreground has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name="import-mode"
              checked={value === id}
              onChange={() => onChange(id)}
              className="mt-1 accent-foreground"
            />
            <span>
              <span className="block font-medium">{label}</span>
              <span className="block text-foreground/60">{hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
