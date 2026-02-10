import { useState } from "react";
import { ArrowDownUp, ArrowDownWideNarrow, ArrowUpNarrowWide, type LucideIcon } from "lucide-react";
import { TooltipView } from "@/ui/components/tooltip/tooltip";

export enum AscDescSortValue {
    ASC = "ASC",
    DESC = "DESC",
    NONE = "NONE",
}

export interface AscDescSortProps {
    value?: AscDescSortValue;
    onChange: (value: AscDescSortValue) => void;
    icons?: {
        none?: LucideIcon;
        asc?: LucideIcon;
        desc?: LucideIcon;
    };
    tooltips?: {
        none?: string;
        asc?: string;
        desc?: string;
    };
    className?: string;
}

const DEFAULT_ICONS = {
    none: ArrowDownUp,
    asc: ArrowUpNarrowWide,
    desc: ArrowDownWideNarrow,
};

const DEFAULT_TOOLTIPS: Record<AscDescSortValue, string> = {
    [AscDescSortValue.NONE]: "Sort",
    [AscDescSortValue.ASC]: "Ascending",
    [AscDescSortValue.DESC]: "Descending",
};

export function AscDescSort({
    value = AscDescSortValue.NONE,
    onChange,
    icons = {},
    tooltips = {},
    className = "",
}: AscDescSortProps) {
    const [currentValue, setCurrentValue] = useState(value);

    // Filter out undefined values before merging to preserve defaults
    const filteredIcons = Object.fromEntries(
        Object.entries(icons).filter(([, v]) => v !== undefined)
    ) as typeof icons;
    const mergedIcons = { ...DEFAULT_ICONS, ...filteredIcons };

    // Merge custom tooltips with defaults
    const filteredTooltips = Object.fromEntries(
        Object.entries(tooltips).filter(([, v]) => v !== undefined)
    ) as typeof tooltips;
    const mergedTooltips: Record<AscDescSortValue, string> = {
        ...DEFAULT_TOOLTIPS,
        ...filteredTooltips,
    } as Record<AscDescSortValue, string>;

    const handleClick = () => {
        let nextValue: AscDescSortValue;
        switch (currentValue) {
            case AscDescSortValue.NONE:
                nextValue = AscDescSortValue.ASC;
                break;
            case AscDescSortValue.ASC:
                nextValue = AscDescSortValue.DESC;
                break;
            case AscDescSortValue.DESC:
                nextValue = AscDescSortValue.NONE;
                break;
            default:
                nextValue = AscDescSortValue.NONE;
        }
        setCurrentValue(nextValue);
        onChange(nextValue);
    };

    const IconComponent = mergedIcons[
        currentValue === AscDescSortValue.NONE
            ? "none"
            : currentValue === AscDescSortValue.ASC
              ? "asc"
              : "desc"
    ]!;

    // text-tertiary when no sort, text-primary when sorted
    const iconColorClass = currentValue === AscDescSortValue.NONE
        ? "text-tertiary"
        : "text-primary";

    const button = (
        <button
            type="button"
            onClick={handleClick}
            className={`p-1 hover:bg-(--table-row-hover-bg) rounded transition-colors cursor-pointer ${className}`}
            aria-label={`Sort: ${currentValue.toLowerCase()}`}
        >
            <IconComponent className={`size-3.5 ${iconColorClass}`} />
        </button>
    );

    return (
        <TooltipView trigger={button} content={mergedTooltips[currentValue]} />
    );
}
