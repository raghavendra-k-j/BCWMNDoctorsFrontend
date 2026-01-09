import React from "react";
import { ChevronsUpDown } from "lucide-react";
import {
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/ui/components/accordion/accordion";
import { cn } from "@/ui/utils/cn";
import { formatDate } from "@/core/utils/date-fmt";
import { LongText } from "@/ui/components/long-text/long-text";
import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip/tooltip";

// --- Types ---

export interface SidebarSectionProps {
    value: string;
    title: string;
    icon: React.ReactNode;
    colorClass: string;
    bgClass: string;
    children: React.ReactNode;
}

export interface InfoRowProps {
    label: string;
    value: any;
    variant?: "default" | "pink" | "subtle" | "indigo" | "green";
}

// --- Utilities ---

export const renderValue = (value: any) => {
    if (value === null || value === undefined || value === "") return "-";
    if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "-";
    if (value instanceof Date) return formatDate(value);
    if (typeof value === "string") {
        const lower = value.toLowerCase();
        if (lower === "yes") return "Yes";
        if (lower === "no") return "No";
        return value.charAt(0).toUpperCase() + value.slice(1);
    }
    return String(value);
};

// --- Sub-components ---

/**
 * Standard container for a section's content
 */
export const SectionWrapper = ({ children }: { children: React.ReactNode }) => (
    <div className="space-y-2 text-sm pt-1">
        {children}
    </div>
);

/**
 * Styled box for nested or conditional fields
 */
export const NestedFieldGroup = ({ children, border = "purple" }: { children: React.ReactNode; border?: "purple" | "pink" }) => {
    const borders = {
        purple: "border-purple-100/30",
        pink: "border-pink-50"
    };
    return (
        <div className={cn("space-y-2 mt-2 pt-2 border-t", borders[border])}>
            {children}
        </div>
    );
};

/**
 * Specialized row highlighting for menstrual pain
 */
export const PainDurationBadge = ({ value }: { value: any }) => (
    <div className="flex flex-col gap-1 ml-4 border-l-2 border-pink-100 pl-3 py-1 my-1">
        <span className="text-[10px] text-gray-400">Duration:</span>
        <span className="bg-pink-50 text-pink-700 px-2 py-0.5 rounded text-[10px] w-fit font-bold uppercase tracking-tight">
            {renderValue(value)}
        </span>
    </div>
);

/**
 * Standard row for displaying a label and a value
 */
export const InfoRow = ({ label, value, variant = "default" }: InfoRowProps) => {
    const variants = {
        default: "",
        pink: "text-pink-700",
        indigo: "text-indigo-700",
        green: "text-green-700",
        subtle: "border-b border-gray-50 pb-1 mb-1"
    };

    return (
        <div className="flex justify-between gap-4 py-0.5">
            <span className="text-gray-500 shrink-0">{label}:</span>
            <span className={cn("font-medium text-right", variants[variant])}>
                {renderValue(value)}
            </span>
        </div>
    );
};

/**
 * Container for a list of items with comments
 */
export const SectionList = ({ items }: { items: { label: string; value: any; comments?: any }[] }) => (
    <div className="space-y-4 mt-1">
        {items.map((item, idx) => (
            <div key={item.label} className={cn("space-y-1.5", idx > 0 && "pt-3 border-t border-gray-100")}>
                <InfoRow label={item.label} value={item.value} />
                <DetailsComment text={item.comments} />
            </div>
        ))}
    </div>
);

export const CommentBox = ({ children, variant = "green" }: {
    children: React.ReactNode,
    variant?: "green" | "orange"
}) => {
    const variants = {
        green: "bg-green-50/40 border-green-200",
        orange: "bg-orange-50/30 border-orange-100/50"
    };
    return (
        <div className={cn("rounded-md p-2 border-l-2 transition-colors", variants[variant])}>
            {children}
        </div>
    );
};

export const SidebarSection = ({ value, title, icon, colorClass, bgClass, children }: SidebarSectionProps) => (
    <AccordionItem value={value} className="border-b border-gray-100 px-4 transition-colors last:border-0">
        <AccordionTrigger
            className={cn(
                "py-3 hover:no-underline [&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto transition-all group -mx-4 px-4",
                bgClass,
                `hover:${bgClass}/60`
            )}
        >
            <span className="flex items-center gap-2">
                <span className={cn("transition-transform group-data-[state=open]:scale-110", colorClass)}>{icon}</span>
                <span className="text-[13px] font-bold uppercase tracking-wide text-gray-700">{title}</span>
            </span>
        </AccordionTrigger>
        <AccordionContent className="pb-4 pt-1 animate-in fade-in duration-300">
            {children}
        </AccordionContent>
    </AccordionItem>
);

/**
 * Specialized action button for toggling all accordion items
 */
export const ExpandAllButton = ({ onClick, isExpanded }: { onClick: () => void; isExpanded: boolean }) => (
    <TooltipView
        content={isExpanded ? "Collapse All Sections" : "Expand All Sections"}
        contentProps={{ side: "top" }}
        trigger={
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClick}
                className="h-6 px-2 text-xs text-gray-400 hover:text-gray-900 flex items-center gap-1 transition-colors"
            >
                <ChevronsUpDown className="h-3 w-3" />
                {isExpanded ? "Collapse All" : "Expand All"}
            </Button>
        }
    />
);

export const DetailsComment = ({ text, variant = "green", maxChars = 100 }: { text: string; variant?: "green" | "orange"; maxChars?: number }) => {
    if (!text) return null;
    return (
        <CommentBox variant={variant}>
            <LongText
                text={text}
                maxChars={maxChars}
                className={cn("italic", variant === "green" ? "text-[11px] text-gray-600" : "text-sm text-gray-700")}
            />
        </CommentBox>
    );
};
