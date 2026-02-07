// components/FilterFooter.tsx
import { Button } from "@/ui/components/button";

interface FilterFooterProps {
    onClear: () => void;
    onApply: () => void;
    clearLabel?: string;
    applyLabel?: string;
}

export function FilterFooter({
    onClear,
    onApply,
    clearLabel = "Clear All",
    applyLabel = "Apply"
}: FilterFooterProps) {
    return (
        <div className="flex justify-between border-t border-gray-300 p-3 bg-white sticky bottom-0">
            <Button variant="ghost" size="sm" onClick={onClear}>
                {clearLabel}
            </Button>
            <Button size="sm" onClick={onApply}>
                {applyLabel}
            </Button>
        </div>
    );
}