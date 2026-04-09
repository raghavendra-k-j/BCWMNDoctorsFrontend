import { useState, useMemo, useEffect, useRef } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { FieldError } from "@/ui/components/field/field";
import type { DiagnosisCondition } from "../../../../api/models/gynac-models/diagnosis-search-schema";


interface DiagnosisSearchCellProps {
    value: string;
    conditions: DiagnosisCondition[];
    onUpdate: (value: string) => void;
    onSelect: (condition: DiagnosisCondition) => void;
    error?: string;
}

export function DiagnosisSearchCell({ value, conditions, onUpdate, onSelect, error }: DiagnosisSearchCellProps) {
    const [open, setOpen] = useState(false);

    // Filter conditions matching the input text
    const filteredConditions = useMemo(() => {
        if (!value) return conditions;
        const lowerVal = value.toLowerCase();
        return conditions.filter(c => c.conditionName.toLowerCase().includes(lowerVal));
    }, [conditions, value]);

    // Handle text change: update value and open the list if there are matches
    const handleTextChange = (val: string) => {
        onUpdate(val);
        // If we clear text, we might want to keep open or close? 
        // Usually search input typing opens the suggestion list.
        setOpen(true);
    };

    // Close popover when an item is selected
    const handleSelect = (condition: DiagnosisCondition) => {
        onSelect(condition);
        setOpen(false);
    };

    return (
        <div className="flex items-center gap-1 w-full">
            <div className="relative flex-1 min-w-0">
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <div>
                            <SearchInput
                                placeholder="Search… (e.g., Menopause)"
                                value={value}
                                onTextChanged={handleTextChange}
                                className="h-9 text-sm"
                            />
                        </div>
                    </PopoverTrigger>

                    <PopoverContent className="p-0 w-[300px]" align="start" onOpenAutoFocus={(e) => e.preventDefault()}>
                        <div className="bg-white max-h-60 overflow-y-auto w-full">
                            {filteredConditions.length === 0 ? (
                                <div className="p-3 text-sm text-gray-500 text-center">No matches found</div>
                            ) : (
                                filteredConditions.map((c) => (
                                    <div
                                        key={c.conditionId}
                                        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                                        onClick={() => handleSelect(c)}
                                    >
                                        <div className="font-medium text-sm text-gray-700">{c.conditionName}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </PopoverContent>
                </Popover>
                {error && <FieldError errors={[{ message: error }]} className="mt-1" />}
            </div>

            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-gray-400 hover:text-gray-600"
                onClick={() => setOpen((prev) => !prev)}
                title="Show search options"
            >
                <MoreHorizontal className="w-4 h-4" />
            </Button>
        </div>
    );
}
