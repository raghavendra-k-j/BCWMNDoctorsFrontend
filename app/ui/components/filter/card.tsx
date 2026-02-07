// components/FilterCard.tsx
import { type ReactNode } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Button } from "@/ui/components/button";
import { Filter } from "lucide-react";
import { FilterFooter } from "./footer";


interface FilterCardProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    activeFiltersLabel: string;
    onApply: () => void;
    onClear: () => void;
    clearLabel?: string;
    applyLabel?: string;
    children: ReactNode;
    width?: string;
    maxHeight?: string;
    align?: "start" | "center" | "end";
    customTrigger?: ReactNode; // Add this
}

export function FilterCard({
    open,
    onOpenChange,
    activeFiltersLabel,
    onApply,
    onClear,
    clearLabel = "Clear All",
    applyLabel = "Apply",
    children,
    width = "w-80",
    maxHeight = "max-h-[350px]",
    align = "end",
    customTrigger // Add this
}: FilterCardProps) {
    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverTrigger asChild>
                {customTrigger || ( // Use custom trigger if provided
                    <Button variant="outline" className="flex items-center gap-2">
                        <Filter size={16} />
                        <span>{activeFiltersLabel || "Filters"}</span>
                    </Button>
                )}
            </PopoverTrigger>

            <PopoverContent className={`${width} p-0 overflow-hidden`} align={align}>
                {/* Scrollable Body */}
                <div className={`${maxHeight} overflow-y-auto p-4 space-y-6`}>
                    {children}
                </div>

                {/* Fixed Footer */}
                <FilterFooter
                    onClear={onClear}
                    onApply={onApply}
                    clearLabel={clearLabel}
                    applyLabel={applyLabel}
                />
            </PopoverContent>
        </Popover>
    );
}