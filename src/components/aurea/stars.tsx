import { Star } from "lucide-react";
import { useState } from "react";
import { cn } from "@/components/aurea/ui";

export function Stars({
  value,
  onChange,
  readOnly = false,
}: {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div
      className="flex items-center gap-1"
      role="radiogroup"
      aria-label="Note sur 5"
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((score) => {
        const on = score <= shown;
        return (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={value === score}
            aria-label={`${score} sur 5`}
            disabled={readOnly}
            onMouseEnter={() => {
              if (!readOnly) setHover(score);
            }}
            onFocus={() => {
              if (!readOnly) setHover(score);
            }}
            onClick={() => onChange?.(score)}
            className="aurea-star grid size-11 place-items-center rounded-lg text-gold transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 disabled:hover:scale-100"
          >
            <Star className={cn("size-7", on ? "fill-current" : "fill-transparent opacity-50")} strokeWidth={1.5} />
          </button>
        );
      })}
      <span className="ml-1 w-8 text-sm tabular-nums text-ink">{shown ? `${shown}/5` : ""}</span>
    </div>
  );
}
