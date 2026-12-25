import { FileCheck, FileJson, FileX } from "lucide-react";
import { useState, type DragEvent } from "react";

type FileDropZoneProps = {
  /** The chosen file, and whether it can be imported. */
  selected: { name: string; isValid: boolean } | null;
  onFile: (file: File | undefined) => void;
};

/** Takes a JSON file by drag and drop or from the file picker. */
export function FileDropZone({ selected, onFile }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    onFile(event.dataTransfer.files[0]);
  }

  // The drop area takes on the chosen file's name and state.
  const dropZone = !selected
    ? {
        icon: FileJson,
        iconClass: "text-foreground/50",
        boxClass: isDragging
          ? "border-foreground bg-foreground/5"
          : "border-foreground/20 hover:bg-foreground/5",
        title: "Drag and drop a JSON file here",
        hint: "or click to choose one",
      }
    : {
        icon: selected.isValid ? FileCheck : FileX,
        iconClass: selected.isValid ? "text-green-600" : "text-red-600",
        boxClass: selected.isValid
          ? "border-green-600 bg-green-500/10"
          : "border-red-600 bg-red-500/10",
        title: selected.name,
        hint: "Click or drop to choose another file",
      };
  const DropIcon = dropZone.icon;

  // A label, so that clicking anywhere in it opens the file picker.
  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed px-4 py-10 text-center has-focus-visible:outline-2 ${dropZone.boxClass}`}
    >
      <DropIcon
        aria-hidden
        className={`mb-3 size-8 ${dropZone.iconClass}`}
      />
      <span className="max-w-full text-sm font-medium break-all">
        {dropZone.title}
      </span>
      <span className="text-sm text-foreground/60">{dropZone.hint}</span>
      <input
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={(event) => {
          onFile(event.target.files?.[0]);
          // Allows choosing the same file again.
          event.target.value = "";
        }}
      />
    </label>
  );
}
