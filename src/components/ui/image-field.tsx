import type { ChangeEvent } from "react";

type ImageFieldProps = {
  label: string;
  /** A data URL, or empty when no image is chosen. */
  value: string;
  onChange: (value: string) => void;
};

export function ImageField({ label, value, onChange }: ImageFieldProps) {
  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Clear the input so the same file can be chosen again after removal.
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col items-start gap-1 text-sm">
      <label className="flex flex-col gap-1 font-medium">
        {label}
        <input
          type="file"
          accept="image/png,image/jpeg"
          onChange={handleFile}
          className="font-normal file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-foreground/20 file:bg-transparent file:px-3 file:py-2 file:text-foreground"
        />
      </label>
      {value && (
        <>
          <span className="text-foreground/60">Image added.</span>
          <button
            type="button"
            onClick={() => onChange("")}
            className="cursor-pointer underline"
          >
            Remove image
          </button>
        </>
      )}
    </div>
  );
}
