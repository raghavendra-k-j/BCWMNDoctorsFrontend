import React from "react";
import { cn } from "@/ui/utils/cn";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PanelLeftClose, PanelLeftOpen, ChevronsUpDown, ChevronDown } from "lucide-react";
import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger
} from "@/ui/components/accordion/accordion";

interface VISSidebarProps {
    children: React.ReactNode;
    className?: string;
    height?: string;
    isCollapsed?: boolean;
    onToggle?: (collapsed: boolean) => void;
    collapsedContent?: React.ReactNode;
}

export function VISSidebar({
    children,
    className,
    height = "h-full",
    isCollapsed = false,
    onToggle,
    collapsedContent
}: VISSidebarProps) {
    const handleToggle = () => {
        onToggle?.(!isCollapsed);
    };

    return (
        <div
            className={cn(
                "flex flex-col border border-gray-200 bg-surface rounded-lg overflow-hidden transition-all duration-300 shadow-sm",
                isCollapsed ? "w-12" : "w-80",
                height,
                className
            )}
        >
            <div className={cn(
                "flex items-center border-b border-gray-200 bg-gray-50/70 shrink-0",
                isCollapsed ? "justify-center py-3" : "justify-end px-4 py-3"
            )}>
                <TooltipView
                    content={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    contentProps={{ side: "right" }}
                    trigger={
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleToggle}
                            className="p-1 h-auto hover:bg-gray-100"
                        >
                            {isCollapsed ? (
                                <PanelLeftOpen className="h-4 w-4 text-gray-600" />
                            ) : (
                                <PanelLeftClose className="h-4 w-4 text-gray-600" />
                            )}
                        </Button>
                    }
                />
            </div>

            <AdminContainer className="flex-1">
                {isCollapsed ? collapsedContent : children}
            </AdminContainer>
        </div>
    );
}

interface VISBlockProps {
    value: string;
    title: string;
    children: React.ReactNode;
    headerAction?: React.ReactNode;
    className?: string;
    defaultOpen?: boolean;
}

export function VISBlock({ value, title, children, headerAction, className, defaultOpen = true }: VISBlockProps) {
    return (
        <AccordionItem value={value} className={cn("border-t border-gray-200 first:border-t-0", className)}>
            <AccordionTrigger
                className={cn(
                    "py-2.5 px-4 hover:no-underline transition-all cursor-pointer",
                    "[&>div]:bg-transparent [&>div]:p-0 [&>div]:w-auto [&>div]:h-auto",
                    "bg-neutral-100 hover:bg-neutral-200/70"
                )}
            >
                <span className="flex-1 text-left text-xs font-bold uppercase text-neutral-700 tracking-wide">
                    {title}
                </span>
                {headerAction && (
                    <div className="mr-1" onClick={(e) => e.stopPropagation()}>
                        {headerAction}
                    </div>
                )}
            </AccordionTrigger>
            <AccordionContent className="pt-0 pb-0 animate-in fade-in duration-300">
                {children}
            </AccordionContent>
        </AccordionItem>
    );
}

interface VISBlockAccordionProps {
    children: React.ReactNode;
    defaultValue?: string[];
    value?: string[];
    onValueChange?: (value: string[]) => void;
    className?: string;
}

export function VISBlockAccordion({
    children,
    defaultValue,
    value,
    onValueChange,
    className
}: VISBlockAccordionProps) {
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

interface VISExpandAllButtonProps {
    onClick: () => void;
    isExpanded: boolean;
}

export function VISExpandAllButton({ onClick, isExpanded }: VISExpandAllButtonProps) {
    return (
        <TooltipView
            content={isExpanded ? "Collapse All Sections" : "Expand All Sections"}
            contentProps={{ side: "top" }}
            trigger={
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onClick}
                    className="h-5 w-5 p-0 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                </Button>
            }
        />
    );
}

interface VISCollapsedIconsProps {
    icons: Array<{
        icon: React.ReactNode;
        title: string;
        onClick?: () => void;
    }>;
}

export function VISCollapsedIcons({ icons }: VISCollapsedIconsProps) {
    return (
        <div className="flex-1 flex flex-col items-center py-4 gap-4">
            {icons.map((item, index) => (
                <TooltipView
                    key={index}
                    content={item.title}
                    contentProps={{ side: "right" }}
                    trigger={
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="p-2 h-auto hover:bg-gray-100"
                            onClick={item.onClick}
                        >
                            {item.icon}
                        </Button>
                    }
                />
            ))}
        </div>
    );
}
