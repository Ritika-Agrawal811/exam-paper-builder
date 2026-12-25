import type { Letterhead } from "@/features/paper/model/letterhead";
import { ImageField } from "@/components/ui/image-field";

const fields = [
  { name: "schoolName", label: "School name", wide: true },
  { name: "examName", label: "Examination", wide: true },
  { name: "subject", label: "Subject", wide: false },
  { name: "subjectCode", label: "Subject code", wide: false },
  { name: "set", label: "Set", wide: false },
  { name: "timeAllowed", label: "Time allowed", wide: false },
  { name: "maximumMarks", label: "Maximum marks", wide: false },
] as const;

type LetterheadFormProps = {
  value: Letterhead;
  onChange: (value: Letterhead) => void;
};

export function LetterheadForm({ value, onChange }: LetterheadFormProps) {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      className="mt-4 grid gap-4 sm:grid-cols-2"
    >
      {fields.map(({ name, label, wide }) => (
        <label
          key={name}
          className={`flex flex-col gap-1 text-sm font-medium ${wide ? "sm:col-span-2" : ""}`}
        >
          {label}
          <input
            name={name}
            value={value[name]}
            onChange={(event) =>
              onChange({ ...value, [name]: event.target.value })
            }
            className="rounded-md border border-foreground/20 bg-background px-3 py-2 font-normal"
          />
        </label>
      ))}

      <div className="sm:col-span-2">
        <ImageField
          label="School logo (optional)"
          value={value.logo}
          onChange={(logo) => onChange({ ...value, logo })}
        />
      </div>
    </form>
  );
}
