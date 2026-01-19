/**
 * Patient Sidebar Components
 * Reusable components using --ps-* scoped variables
 */

import { cn } from "@/ui/utils/cn";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";


// #region CollapsibleSection

/**
 * Props for the CollapsibleSection component.
 */
export interface CollapsibleSectionProps {
    title: string;
    icon?: LucideIcon;
    defaultOpen?: boolean;
    children: ReactNode;
    className?: string;
    variant?: "default" | "neutral" | "warning" | "danger";
    badge?: number;
}

/**
 * A collapsible section with header, icon, optional badge, and expandable content.
 * Supports semantic variants for visual differentiation (neutral, warning, danger).
 */
export function CollapsibleSection({
    title,
    icon: Icon,
    defaultOpen = false,
    children,
    className,
    variant = "default",
    badge
}: CollapsibleSectionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const variantClass = variant !== "default" ? `ps-collapsible--${variant}` : "";

    return (
        <div className={cn("ps-collapsible", variantClass, className)}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="ps-collapsible__header w-full"
            >
                <div className="ps-collapsible__title">
                    {Icon && <Icon className="ps-collapsible__icon" />}
                    <span>{title}</span>
                </div>
                <div className="ps-collapsible__actions">
                    {badge !== undefined && (
                        <span 
                            className={cn(
                                "ps-collapsible__badge",
                                variant === "warning" && "ps-collapsible__badge--warning",
                                variant === "danger" && "ps-collapsible__badge--danger",
                                variant === "neutral" && "ps-collapsible__badge--neutral"
                            )}
                        >
                            {badge}
                        </span>
                    )}
                    <ChevronDown 
                        className={cn(
                            "ps-collapsible__chevron",
                            isOpen && "ps-collapsible__chevron--open"
                        )} 
                    />
                </div>
            </button>
            {isOpen && (
                <div className="ps-collapsible__content">
                    {children}
                </div>
            )}
        </div>
    );
}

// #endregion


// #region SectionDivider

/**
 * A horizontal divider used to separate sections within the sidebar.
 */
export function SectionDivider({ className }: { className?: string }) {
    return <div className={cn("ps-divider", className)} />;
}

// #endregion
