/**
 * Patient Sidebar Components
 * Reusable components using --ps-* scoped variables
 */

import { cn } from "@/ui/utils/cn";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";


// ============================================
// COLLAPSIBLE SECTION with variants
// ============================================

export interface CollapsibleSectionProps {
    title: string;
    icon?: LucideIcon;
    defaultOpen?: boolean;
    children: ReactNode;
    className?: string;
    variant?: "default" | "neutral" | "warning" | "danger";
    badge?: number;
}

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
                <div className="flex items-center gap-2">
                    {badge !== undefined && (
                        <span 
                            className={cn(
                                "text-white px-1.5 py-0.5",
                                variant === "warning" && "bg-[var(--ps-alert-warn-badge)]",
                                variant === "danger" && "bg-[var(--ps-alert-danger-badge)]",
                                variant === "neutral" && "bg-[var(--color-neutral-400)]"
                            )}
                            style={{
                                fontSize: 'var(--ps-alert-badge-size)',
                                fontWeight: 600
                            }}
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


// ============================================
// SECTION DIVIDER
// ============================================

export function SectionDivider({ className }: { className?: string }) {
    return <div className={cn("ps-divider", className)} />;
}


// ============================================
// INFO ROW
// ============================================

export interface InfoRowProps {
    icon: LucideIcon;
    children: ReactNode;
    className?: string;
}

export function InfoRow({ icon: Icon, children, className }: InfoRowProps) {
    return (
        <div className={cn(
            "flex items-center gap-[var(--ps-contact-row-gap)]",
            "text-[length:var(--ps-contact-text-size)]",
            "text-[color:var(--color-gray-600)]",
            className
        )}>
            <Icon 
                className="shrink-0 text-[color:var(--color-gray-400)]"
                style={{ 
                    width: 'var(--ps-contact-icon-size)', 
                    height: 'var(--ps-contact-icon-size)' 
                }}
            />
            <span style={{ fontWeight: 'var(--ps-contact-text-weight)' }} className="tracking-tight truncate">
                {children}
            </span>
        </div>
    );
}
