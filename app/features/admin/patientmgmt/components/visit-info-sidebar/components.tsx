import React from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/ui/components/accordion/accordion";
import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip/tooltip";

interface VISAccordionProps {
    children: React.ReactNode;
    defaultValue?: string[];
    value?: string[];
    onValueChange?: (value: string[]) => void;
    className?: string;
}

export function VISAccordion({
    children,
    defaultValue,
    value,
    onValueChange,
    className
}: VISAccordionProps) {
    return (
        <Accordion
            type="multiple"
            defaultValue={defaultValue}
            value={value}
            onValueChange={onValueChange}
            className={cn("w-full", className)}
        >
            {children}
        </Accordion>
    );
}

interface VISSubsectionProps {
    value: string;
    title: string;
    icon: React.ReactNode;
    headerBg?: string;
    headerFg?: string;
    children: React.ReactNode;
    className?: string;
}

export function VISSubsection({
    value,
    title,
    icon,
    headerBg = "bg-gray-100/50",
    headerFg = "text-gray-600",
    children,
    className
}: VISSubsectionProps) {
    return (
        <AccordionItem
            value={value}
            className={cn(
                "border-b border-gray-100 last:border-0",
                className
            )}
        >
            <AccordionTrigger
                className={cn(
                    "py-2.5 px-4 hover:no-underline transition-all group cursor-pointer",
                    "[&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto",
                    headerBg,
                    `hover:opacity-80`
                )}
            >
                <span className="flex items-center gap-2">
                    <TooltipView
                        content={title}
                        contentProps={{ side: "top" }}
                        trigger={
                            <span className={cn(
                                "transition-transform group-data-[state=open]:scale-110",
                                headerFg
                            )}>
                                {icon}
                            </span>
                        }
                    />
                    <span className={cn(
                        "text-xs font-bold uppercase tracking-wide",
                        headerFg
                    )}>
                        {title}
                    </span>
                </span>
            </AccordionTrigger>
            <AccordionContent className="pb-3 pt-1 px-4 animate-in fade-in duration-300">
                {children}
            </AccordionContent>
        </AccordionItem>
    );
}

interface VISDataItemProps {
    label: string;
    value: React.ReactNode;
    className?: string;
}

export function VISDataItem({ label, value, className }: VISDataItemProps) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <span className="text-xs text-secondary">{label}</span>
            <span className="text-sm font-medium text-default">
                {value ?? "-"}
            </span>
        </div>
    );
}

interface VISSectionContentProps {
    children: React.ReactNode;
    className?: string;
}

export function VISSectionContent({ children, className }: VISSectionContentProps) {
    return (
        <div className={cn("space-y-3", className)}>
            {children}
        </div>
    );
}

interface VISCommentProps {
    text: string;
    className?: string;
}

export function VISComment({ text, className }: VISCommentProps) {
    if (!text) return null;

    return (
        <div className={cn(
            "rounded-md p-2 border-l-2 text-sm italic bg-gray-50 border-gray-200 text-gray-600",
            className
        )}>
            {text}
        </div>
    );
}
