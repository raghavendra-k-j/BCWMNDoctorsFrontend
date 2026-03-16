import { FilterBadge } from "./filter-badge";
import { cn } from "@/ui/utils/cn";

// ─── Reusable pill toggle helper ─────────────────────────────────────────────

export function toggleItem<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((v) => v !== item) : [...arr, item];
}

// ─── Pill group for id+label options ─────────────────────────────────────────

export function PillGroup({
    options,
    selected,
    onToggle,
}: {
    options: { id: string; label: string }[];
    selected: string[];
    onToggle: (id: string) => void;
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map((opt) => {
                const isSelected = selected.includes(opt.id);
                return (
                    <button
                        key={opt.id}
                        type="button"
                        onClick={() => onToggle(opt.id)}
                        className="focus:outline-none"
                    >
                        <FilterBadge
                            variant={isSelected ? "primary" : "outline"}
                            size="md"
                            rounded
                            active={isSelected}
                            className={cn(
                                "cursor-pointer select-none transition-all duration-150",
                                isSelected
                                    ? "ring-2 ring-primary/30"
                                    : "hover:bg-neutral-100"
                            )}
                        >
                            {opt.label}
                        </FilterBadge>
                    </button>
                );
            })}
        </div>
    );
}