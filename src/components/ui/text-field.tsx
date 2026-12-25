import type { ComponentProps } from "react";

export const inputClass =
  "w-full min-w-0 rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm font-normal disabled:opacity-40";

/** A labelled input. */
export function TextField({
  label,
  className = "",
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={`flex flex-col gap-1 text-sm font-medium ${className}`}>
      {label}
      <input className={inputClass} {...props} />
    </label>
  );
}
