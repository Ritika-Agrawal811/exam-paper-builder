import { Bold, ChevronDown, Italic, Underline } from "lucide-react";

import {
  defaultPaperStyle,
  limits,
  marginSides,
  paperFonts,
  textParts,
  type PaperFont,
  type PaperStyle,
  type TextPart,
  type TextStyle,
} from "@/features/paper/model/paper-style";

const toggles = [
  { id: "bold", label: "Bold", icon: Bold },
  { id: "italic", label: "Italic", icon: Italic },
  { id: "underline", label: "Underline", icon: Underline },
] as const;

const inputClass =
  "rounded-md border border-foreground/20 bg-background px-3 py-2 text-sm font-normal";

type StylePanelProps = {
  value: PaperStyle;
  onChange: (value: PaperStyle) => void;
};

export function StylePanel({ value, onChange }: StylePanelProps) {
  function setText(part: TextPart, changes: Partial<TextStyle>) {
    onChange({
      ...value,
      text: { ...value.text, [part]: { ...value.text[part], ...changes } },
    });
  }

  return (
    <form onSubmit={(event) => event.preventDefault()} className="space-y-8">
      <fieldset>
        <legend className="mb-3 font-semibold">Page margins (mm)</legend>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {marginSides.map(({ id, label }) => (
            <label key={id} className="flex flex-col gap-1 text-sm font-medium">
              {label}
              <input
                type="number"
                name={`margin-${id}`}
                {...limits.margin}
                step="any"
                // An emptied field is NaN until a new number is typed.
                value={Number.isNaN(value.margins[id]) ? "" : value.margins[id]}
                onChange={(event) =>
                  onChange({
                    ...value,
                    margins: {
                      ...value.margins,
                      [id]: event.target.valueAsNumber,
                    },
                  })
                }
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex max-w-xs flex-col gap-1 font-semibold">
        Font
        {/* The native arrow ignores padding, so draw our own. */}
        <span className="relative">
          <select
            name="font"
            value={value.font}
            onChange={(event) =>
              onChange({ ...value, font: event.target.value as PaperFont })
            }
            className={`${inputClass} w-full cursor-pointer appearance-none pr-10`}
          >
            {Object.entries(paperFonts).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2"
          />
        </span>
      </label>

      <fieldset>
        <legend className="mb-1 font-semibold">Text by section (size in pt)</legend>
        <ul className="divide-y divide-foreground/10">
          {textParts.map(({ id, label }) => {
            const style = value.text[id];

            return (
              <li
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <span className="text-sm font-medium">{label}</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    name={`size-${id}`}
                    aria-label={`${label} font size`}
                    {...limits.size}
                    value={Number.isNaN(style.size) ? "" : style.size}
                    onChange={(event) =>
                      setText(id, { size: event.target.valueAsNumber })
                    }
                    className={`${inputClass} mr-2 w-20`}
                  />
                  {toggles.map((toggle) => (
                    <button
                      key={toggle.id}
                      type="button"
                      aria-label={`${label} ${toggle.label.toLowerCase()}`}
                      aria-pressed={style[toggle.id]}
                      title={toggle.label}
                      onClick={() =>
                        setText(id, { [toggle.id]: !style[toggle.id] })
                      }
                      className="cursor-pointer rounded-md border border-foreground/20 p-2 hover:bg-foreground/5 aria-pressed:bg-foreground aria-pressed:text-background"
                    >
                      <toggle.icon aria-hidden className="size-4" />
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <button
        type="button"
        onClick={() => onChange(defaultPaperStyle)}
        className="cursor-pointer text-sm underline"
      >
        Reset to default
      </button>
    </form>
  );
}
