import { Plus, Trash2 } from "lucide-react";

import { inputClass } from "@/components/ui/text-field";

type ListFieldProps = {
  legend: string;
  itemLabel: (index: number) => string;
  addLabel: string;
  items: { key: string; value: string }[];
  onAdd: () => void;
  onEdit: (index: number, value: string) => void;
  onRemove: (index: number) => void;
};

/** One box per item, so it is clear where each starts and ends. */
export function ListField({
  legend,
  itemLabel,
  addLabel,
  items,
  onAdd,
  onEdit,
  onRemove,
}: ListFieldProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {items.map(({ key, value }, index) => (
        <div key={key} className="flex items-center gap-2">
          <span aria-hidden className="w-6 shrink-0 text-sm text-foreground/60">
            {itemLabel(index)}
          </span>
          <input
            aria-label={`${legend} ${itemLabel(index)}`}
            value={value}
            onChange={(event) => onEdit(index, event.target.value)}
            className={inputClass}
          />
          <button
            type="button"
            aria-label={`Remove ${legend} ${itemLabel(index)}`}
            onClick={() => onRemove(index)}
            className="cursor-pointer rounded-md p-2 text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="flex cursor-pointer items-center gap-1 rounded-md border border-foreground/20 px-3 py-2 text-sm font-medium hover:bg-foreground/5"
      >
        <Plus aria-hidden className="size-4" />
        {addLabel}
      </button>
    </fieldset>
  );
}

/** Adapts a plain list of strings to the props of ListField. */
export function stringList(
  values: string[],
  onChange: (values: string[]) => void,
) {
  return {
    // Position is the only identity these have, and the inputs are controlled.
    items: values.map((value, index) => ({ key: String(index), value })),
    onAdd: () => onChange([...values, ""]),
    onEdit: (index: number, value: string) =>
      onChange(values.with(index, value)),
    onRemove: (index: number) => onChange(values.toSpliced(index, 1)),
  };
}
