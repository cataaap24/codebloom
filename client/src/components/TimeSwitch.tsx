import { timeFromClock, type TimeOfDay } from "@/lib/gardenLevels";
import { cn } from "@/lib/utils";
import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useState } from "react";

const OPTIONS: { value: TimeOfDay; label: string; icon: typeof Sun }[] = [
  { value: "amanecer", label: "Amanecer", icon: Sunrise },
  { value: "dia", label: "Día", icon: Sun },
  { value: "atardecer", label: "Atardecer", icon: Sunset },
  { value: "noche", label: "Noche", icon: Moon },
];

/** Starts at the real time of day; the choice lasts while the page is open. */
export function useGardenTime() {
  return useState<TimeOfDay>(() => timeFromClock());
}

export function TimeSwitch({ value, onChange }: { value: TimeOfDay; onChange: (t: TimeOfDay) => void }) {
  return (
    <div role="radiogroup" aria-label="Hora del día en el jardín" className="glass inline-flex rounded-full p-1">
      {OPTIONS.map(({ value: v, label, icon: Icon }) => {
        const active = v === value;
        return (
          <button
            key={v}
            role="radio"
            aria-checked={active}
            title={label}
            onClick={() => onChange(v)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition-all",
              active ? "btn-gel !px-3.5" : "text-ink/65 hover:bg-white/60 hover:text-ink"
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={2.2} />
            <span className={cn(active ? "inline" : "hidden md:inline")}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
