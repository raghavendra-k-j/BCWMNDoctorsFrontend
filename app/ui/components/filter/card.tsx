import { type ReactNode } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Button } from "@/ui/components/button";
import { SlidersHorizontal } from "lucide-react";
import { FilterFooter } from "./footer";
import { Badge } from "@/ui/components/badge";

interface FilterCardProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    activeFiltersCount: number;
    onApply: () => void;
    onClear: () => void;
    clearLabel?: string;
    applyLabel?: string;
    children: ReactNode;
    width?: string;
    maxHeight?: string;
    align?: "start" | "center" | "end";
    customTrigger?: ReactNode;
}

export function FilterCard({
    open,
    onOpenChange,
    activeFiltersCount,
    onApply,
    onClear,
    clearLabel = "Clear All",
    applyLabel = "Apply",
    children,
    width = "w-80",
    maxHeight = "max-h-[350px]",
    align = "end",
    customTrigger
}: FilterCardProps) {
    return (
        <Popover open={open} onOpenChange={onOpenChange}>
            <PopoverTrigger asChild>
                {customTrigger ? (
                    customTrigger
                ) : (
                    <Button
                        variant={activeFiltersCount > 0 ? "primary-outlined" : "outline"}
                        size="sm"
                        className="gap-2 h-9"
                    >
                        <SlidersHorizontal className="size-4" />
                        {activeFiltersCount > 0 && (
                            <Badge
                                variant="default"
                                className="px-1.5 py-0 h-5 min-w-[20px] justify-center"
                            >
                                {activeFiltersCount}
                            </Badge>
                        )}
                    </Button>
                )}
            </PopoverTrigger>

            <PopoverContent className={`${width} p-0 overflow-hidden`} align={align}>
                {/* Scrollable Body */}
                <div className={`${maxHeight} overflow-y-auto p-0 space-y-0`}>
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