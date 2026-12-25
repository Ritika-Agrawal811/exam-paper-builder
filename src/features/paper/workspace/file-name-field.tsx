import { Pencil } from "lucide-react";
import { useState, type FormEvent } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { inputClass } from "@/components/ui/text-field";
import { toFileName } from "@/features/paper/export/file-name";

type FileNameFieldProps = {
  value: string;
  /** Given an empty name when it is cleared, to go back to the usual one. */
  onChange: (name: string) => void;
};

/** The name of the paper's downloads, renamed in place. */
export function FileNameField({ value, onChange }: FileNameFieldProps) {
  const [isEditing, setIsEditing] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("fileName");
    onChange(toFileName(String(typed)));
    setIsEditing(false);
  }

  if (!isEditing) {
    return (
      <div className="flex items-center gap-1">
        <p className="min-w-0 text-sm break-all text-foreground/60">{value}</p>
        <IconButton
          icon={Pencil}
          tooltip="Rename"
          onClick={() => setIsEditing(true)}
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsEditing(false);
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input
        name="fileName"
        aria-label="File name for downloads"
        defaultValue={value}
        autoFocus
        onFocus={(event) => event.target.select()}
        className={`${inputClass} max-w-sm min-w-0 flex-1`}
      />
      <button
        type="submit"
        className="cursor-pointer rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background"
      >
        Save
      </button>
      <button
        type="button"
        onClick={() => setIsEditing(false)}
        className="cursor-pointer rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5"
      >
        Cancel
      </button>
    </form>
  );
}
