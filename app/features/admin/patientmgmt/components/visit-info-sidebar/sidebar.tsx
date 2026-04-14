import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import {
    ChevronDown,
    ChevronsUpDown,
    PanelLeftClose,
    PanelLeftOpen
} from "lucide-react";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

//#region Expand Collapse Context

type ExpandCollapseSetter = (expanded: boolean) => void;

type VISSecondaryExpandContextType = {
    registerSection: (setter: ExpandCollapseSetter) => void;
    unregisterSection: (setter: ExpandCollapseSetter) => void;
    expandAll: () => void;
    collapseAll: () => void;
};

const VISSecondaryExpandContext = createContext<VISSecondaryExpandContextType | null>(null);

export const useVISSecondaryExpand = () => {
    const context = useContext(VISSecondaryExpandContext);
    if (!context) {
        return null;
    }
    return context;
};

//#endregion

/**
 * A collapsable sidebar component for patient visit information.
 * Supports expanded and collapsed states.
 */
export function VISSidebar({
    children,
    className,
    defaultCollapsed = false
}: {
    children: React.ReactNode;
    className?: string;
    defaultCollapsed?: boolean;
}) {
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

    return (
        <div className={cn(
            "flex flex-col border border-default bg-surface rounded-(--card-radius) overflow-hidden transition-all duration-300 shadow-sm h-full",
            isCollapsed ? "w-12" : "w-80",
            className
        )}>
            <div className={cn(
                "flex items-center border-b border-default shrink-0 py-1.5",
                isCollapsed ? "justify-center" : "justify-end px-4"
            )}>
                <TooltipView
                    trigger={
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-tertiary"
                            onClick={() => setIsCollapsed(!isCollapsed)}
                        >
                            {isCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
                        </Button>
                    }
                    content={isCollapsed ? "Open sidebar" : "Close sidebar"}
                />
            </div>

            <div className="flex-1 overflow-hidden relative">
                <div className={cn(
                    "absolute inset-0 flex flex-col items-center pt-10 transition-opacity duration-300",
                    isCollapsed ? "opacity-100 delay-100" : "opacity-0 pointer-events-none"
                )}>
                    <span className="[writing-mode:vertical-rl] rotate-180 font-bold tracking-[0.25em] text-[10px] uppercase text-tertiary select-none whitespace-nowrap">
                        Visit Summary & Linked Appointment
                    </span>
                </div>

                <div className={cn(
                    "absolute top-0 bottom-0 left-0 w-80 overflow-y-auto overflow-x-hidden transition-opacity duration-300",
                    isCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"
                )}>
                    {children}
                </div>
            </div>
        </div>
    );
}

/**
 * A primary section within the sidebar using a simplified toggle mechanism.
 * Features a bold uppercase title and an optional header action button.
 */
export function VISPrimarySection({
    title,
    children,
    className,
    defaultOpen = false,
    headerAction,
    icon: Icon,
    headerBg = "bg-neutral-50",
    headerFg = "text-default",
    headerIconBg,
    borderLeft = "border-primary-300",
    secondaryAction,
    expandCollapseAll = false
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
    defaultOpen?: boolean;
    headerAction?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    headerBg?: string;
    headerFg?: string;
    headerIconBg?: string;
    borderLeft?: string;
    secondaryAction?: React.ReactNode;
    expandCollapseAll?: boolean;
}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const [isAllExpanded, setIsAllExpanded] = useState(true);
    const sectionSettersRef = useRef<Set<ExpandCollapseSetter>>(new Set());

    const registerSection = useCallback((setter: ExpandCollapseSetter) => {
        sectionSettersRef.current.add(setter);
    }, []);

    const unregisterSection = useCallback((setter: ExpandCollapseSetter) => {
        sectionSettersRef.current.delete(setter);
    }, []);

    const expandAll = useCallback(() => {
        setIsAllExpanded(true);
        sectionSettersRef.current.forEach(setter => setter(true));
    }, []);

    const collapseAll = useCallback(() => {
        setIsAllExpanded(false);
        sectionSettersRef.current.forEach(setter => setter(false));
    }, []);

    const toggleAll = () => {
        if (isAllExpanded) {
            collapseAll();
        } else {
            expandAll();
        }
    };

    const contextValue: VISSecondaryExpandContextType = {
        registerSection,
        unregisterSection,
        expandAll,
        collapseAll
    };

    return (
        <div className="border-b border-primary-50/50 last:border-0">
            <VISSecondaryExpandContext.Provider value={expandCollapseAll ? contextValue : null}>
                <div
                    className={cn(
                        "w-full flex items-center justify-between pr-3 pl-3 py-2 group transition-colors select-none cursor-pointer",
                        headerBg,
                        "hover:opacity-90",
                        "shadow-sm",
                        "border-l-5",
                        headerFg,
                        borderLeft,
                        className
                    )}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <span className="text-xs font-bold tracking-wide flex-1 mr-2 flex items-center gap-2">
                        {Icon && (
                            <span className={cn("rounded-md p-1", headerIconBg)}>
                                <Icon className="size-4" />
                            </span>
                        )}
                        {title}
                    </span>

                    <div className="flex items-center gap-2">
                        {headerAction && isOpen && (
                            <div onClick={(e) => e.stopPropagation()}>
                                {headerAction}
                            </div>
                        )}
                        {expandCollapseAll && isOpen && (
                            <TooltipView
                                trigger={
                                    <div onClick={(e) => {
                                        e.stopPropagation();
                                        toggleAll();
                                    }} className="cursor-pointer">
                                        {isAllExpanded ? (
                                            <ChevronsUpDown className="size-4 opacity-60" />
                                        ) : (
                                            <ChevronsUpDown className="size-4 opacity-100" />
                                        )}
                                    </div>
                                }
                                content={isAllExpanded ? "Collapse all sections" : "Expand all sections"}
                            />
                        )}
                        {secondaryAction && (
                            <div onClick={(e) => e.stopPropagation()}>
                                {secondaryAction}
                            </div>
                        )}
                        <TooltipView
                            trigger={<ChevronDown className={cn("size-4 transition-transform duration-200", isOpen && "rotate-180")} />}
                            content={isOpen ? "Collapse section" : "Expand section"}
                        />
                    </div>
                </div>

                <div className={cn(
                    "grid transition-all duration-300 ease-in-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}>
                    <div className="overflow-hidden">
                        {children}
                    </div>
                </div>
            </VISSecondaryExpandContext.Provider>
        </div>
    );
}

/**
 * A secondary subsection tailored for displaying specific data categories.
 * Features a streamlined header and a subtle hover effect.
 */
export function VISSecondarySection({
    title,
    children,
    className,
    defaultOpen = false,
    icon: Icon,
    headerBg = "bg-neutral-50/50",
    headerFg = "text-secondary",
    borderLeft = "border-primary",
    headerAction,
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
    defaultOpen?: boolean;
    icon?: React.ComponentType<{ className?: string }>;
    headerBg?: string;
    headerFg?: string;
    borderLeft?: string;
    headerAction?: React.ReactNode;
}) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const expandContext = useVISSecondaryExpand();

    useEffect(() => {
        if (expandContext) {
            expandContext.registerSection(setIsOpen);
            return () => {
                expandContext.unregisterSection(setIsOpen);
            };
        }
    }, [expandContext]);

    const handleClick = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className={cn("border-b border-default last:border-0 shadow-xs")}>
            <div
                className={cn(
                    "w-full flex items-center justify-between pl-4 pr-4 py-3 text-left group transition-colors select-none cursor-pointer",
                    headerBg,
                    headerFg,
                    "border-l-3",
                    borderLeft,
                    className,
                )}
                onClick={handleClick}
            >
                <span className="text-xs font-bold tracking-wide flex items-center gap-2 flex-1">
                    {Icon && <Icon className="size-4" />}
                    {title}
                </span>

                <div className="flex items-center gap-2">
                    {headerAction && (
                        <div onClick={(e) => e.stopPropagation()}>
                            {headerAction}
                        </div>
                    )}
                    <ChevronDown className={cn("size-4 opacity-60 transition-transform duration-200", isOpen && "rotate-180")} strokeWidth={2.5} />
                </div>
            </div>
            <div className={cn(
                "grid transition-all duration-200 ease-in-out bg-surface",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            )}>
                <div className="overflow-hidden pl-5 pr-4">
                    {children}
                </div>
            </div>
        </div>
    );
}

/**
 * A utility button to expand or collapse all sidebar sections.
 * Provides a single interaction point to toggle the state of all sections.
 */
export function VISExpandCollapseButton({
    isExpanded,
    onClick
}: {
    isExpanded: boolean;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className="p-1 hover:bg-black/10 rounded transition-colors"
            type="button"
        >
            <ChevronsUpDown className={cn("size-3.5 opacity-60", isExpanded && "text-black opacity-100")} strokeWidth={2.5} />
        </button>
    );
}

/**
 * A standard key-value display component.
 * Renders a small secondary label above a primary data value.
 */
export function VISDataItem({ label, value, className }: {
    label: string;
    value: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <span className="text-sm text-secondary">{label}</span>
            <span className="text-xs font-medium text-default">
                {value ?? "-"}
            </span>
        </div>
    );
}

/**
 * A styled component for displaying comments or notes.
 * Renders text in a distinct italicized block with a left border.
 */
export function VISComment({ text, className }: {
    text: string;
    className?: string;
}) {
    if (!text) return null;

    return (
        <div className={cn(
            "rounded-md p-2 border-l-2 text-xs italic bg-neutral-50 border-default text-default",
            className
        )}>
            {text}
        </div>
    );
}