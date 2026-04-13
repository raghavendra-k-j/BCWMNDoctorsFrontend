"use client";

import * as React from "react";
import { cn } from "@/ui/utils/cn";
import { Button } from "@/ui/components/button/button";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "./alert-dialog";
import { AlertTriangle, Info, ShieldAlert, type LucideIcon } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Visual variant of the standardized alert dialog.
 *
 * Each variant controls the icon badge color, default icon, and primary action
 * button styling to create a consistent Atlassian-inspired visual language.
 *
 * - `warning` — amber tones, triangle icon (e.g. empty selection, recording active)
 * - `danger`  — red tones, shield icon (e.g. destructive or blocking actions)
 * - `info`    — blue tones, info icon (e.g. informational confirmations)
 * - `default` — neutral tones, info icon (generic)
 */
export type StandardizedAlertVariant = "warning" | "danger" | "info" | "default";

/**
 * Configuration for a single action button rendered in the dialog footer.
 */
export interface StandardizedAlertAction {
    /** Button label text */
    label: string;
    /**
     * Visual priority of the button.
     * - `primary`   — filled button using the variant's accent color
     * - `secondary` — outlined/ghost button for dismiss or cancel actions
     */
    priority: "primary" | "secondary";
    /** Click handler. Can be async — the button will show a loading spinner. */
    onClick: () => void | Promise<void>;
    /** Whether the button is in a loading state */
    loading?: boolean;
    /** Whether the button is disabled */
    disabled?: boolean;
}

/**
 * Props for the `StandardizedAlertDialog` component.
 *
 * This is the **single reusable alert template** that all medical-history dialogs
 * (and potentially other features) compose through. It enforces:
 *
 * 1. **Consistent Atlassian-style visuals** — clean white surfaces, subtle shadows,
 *    hierarchical typography, and color-coded icon badges.
 * 2. **Strict typing** — every prop is explicitly typed; no ad-hoc overrides.
 * 3. **Composition via ReactNode body** — the `children` prop accepts arbitrary
 *    content, so each dialog can render specialized lists, forms, or messages.
 */
export interface StandardizedAlertDialogProps {
    /** Whether the dialog is open */
    open: boolean;
    /** Callback when the dialog's open state changes (e.g. backdrop click, escape key) */
    onOpenChange: (open: boolean) => void;
    /** Visual variant controlling colors and default icon */
    variant?: StandardizedAlertVariant;
    /** Override the default icon for the variant */
    icon?: LucideIcon;
    /** Dialog title text — rendered as the accessible heading */
    title: string;
    /** Optional subtitle text rendered below the title in muted color */
    subtitle?: string;
    /**
     * Body content rendered between the header and footer.
     * Accepts any ReactNode — use this for custom lists, descriptions, etc.
     */
    children?: React.ReactNode;
    /** Action buttons rendered in the footer. Ordered left-to-right. */
    actions: StandardizedAlertAction[];
    /** Optional className override for the content container */
    className?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Variant Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps each variant to its visual tokens.
 *
 * @remarks
 * The Atlassian design language uses color-coded icon badges with soft backgrounds
 * and on-soft foreground colors. The primary action button picks up the variant's
 * semantic meaning (e.g. destructive red for danger, blue for info).
 */
const VARIANT_CONFIG: Record<
    StandardizedAlertVariant,
    {
        /** Default Lucide icon when no override is provided */
        defaultIcon: LucideIcon;
        /** CSS classes for the circular icon badge container */
        iconBadgeClass: string;
        /** CSS classes for the icon inside the badge */
        iconClass: string;
        /** Button variant for the primary action */
        primaryButtonVariant: React.ComponentProps<typeof Button>["variant"];
    }
> = {
    warning: {
        defaultIcon: AlertTriangle,
        iconBadgeClass: "bg-amber-50 border-amber-200 text-amber-600",
        iconClass: "text-amber-600",
        primaryButtonVariant: "default",
    },
    danger: {
        defaultIcon: ShieldAlert,
        iconBadgeClass: "bg-red-50 border-red-200 text-red-600",
        iconClass: "text-red-600",
        primaryButtonVariant: "destructive",
    },
    info: {
        defaultIcon: Info,
        iconBadgeClass: "bg-blue-50 border-blue-200 text-blue-600",
        iconClass: "text-blue-600",
        primaryButtonVariant: "default",
    },
    default: {
        defaultIcon: Info,
        iconBadgeClass: "bg-neutral-100 border-neutral-200 text-neutral-600",
        iconClass: "text-neutral-600",
        primaryButtonVariant: "default",
    },
};

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A standardized, Atlassian-style alert dialog component.
 *
 * Provides a consistent visual treatment for all warning, blocking, and
 * confirmation dialogs across the application. Built on top of Radix UI's
 * `AlertDialog` primitives with a clean white surface, subtle drop shadow,
 * color-coded icon badge, hierarchical typography, and clearly prioritized
 * action buttons.
 *
 * @example
 * ```tsx
 * <StandardizedAlertDialog
 *     open={isOpen}
 *     onOpenChange={setIsOpen}
 *     variant="warning"
 *     title="Unresolved Items"
 *     subtitle="Please review the following items before leaving."
 *     actions={[
 *         { label: "Go Back", priority: "primary", onClick: handleGoBack },
 *         { label: "Dismiss", priority: "secondary", onClick: handleDismiss },
 *     ]}
 * >
 *     <ul>...</ul>
 * </StandardizedAlertDialog>
 * ```
 */
export function StandardizedAlertDialog({
    open,
    onOpenChange,
    variant = "default",
    icon,
    title,
    subtitle,
    children,
    actions,
    className,
}: StandardizedAlertDialogProps) {
    const config = VARIANT_CONFIG[variant];
    const IconComponent = icon ?? config.defaultIcon;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent
                className={cn(
                    // Clean white surface with subtle shadow — Atlassian aesthetic
                    "max-w-md overflow-hidden p-0 gap-0",
                    "shadow-lg border-none rounded-xl",
                    className,
                )}
            >
                {/* ─── Header: Icon Badge + Title + Subtitle ─── */}
                <AlertDialogHeader className="px-6 pt-6 pb-4 space-y-3">
                    {/* Icon badge — circular with soft variant-colored background */}
                    <div
                        className={cn(
                            "flex items-center justify-center",
                            "h-11 w-11 rounded-full border",
                            config.iconBadgeClass,
                        )}
                    >
                        <IconComponent
                            className={cn("h-5 w-5", config.iconClass)}
                            aria-hidden
                        />
                    </div>

                    {/* Title and subtitle */}
                    <div className="space-y-1.5">
                        <AlertDialogTitle className="text-base font-semibold text-default leading-snug tracking-tight">
                            {title}
                        </AlertDialogTitle>
                        {subtitle && (
                            <AlertDialogDescription className="text-sm text-secondary leading-relaxed">
                                {subtitle}
                            </AlertDialogDescription>
                        )}
                    </div>
                </AlertDialogHeader>

                {/* ─── Body: Arbitrary content via children ─── */}
                {children && (
                    <div className="px-6 pb-4">
                        {children}
                    </div>
                )}

                {/* ─── Footer: Action Buttons ─── */}
                <AlertDialogFooter
                    className={cn(
                        "flex-row justify-end gap-2",
                        "px-6 py-4",
                        "border-t border-neutral-100 bg-neutral-50/40",
                    )}
                >
                    {/* Render secondary actions first (left), primary actions last (right)
                        to follow Atlassian's button ordering convention */}
                    {actions
                        .sort((a, b) => {
                            if (a.priority === "secondary" && b.priority === "primary") return -1;
                            if (a.priority === "primary" && b.priority === "secondary") return 1;
                            return 0;
                        })
                        .map((action, index) => (
                            <Button
                                key={index}
                                variant={
                                    action.priority === "primary"
                                        ? config.primaryButtonVariant
                                        : "outline"
                                }
                                onClick={action.onClick}
                                loading={action.loading}
                                disabled={action.disabled}
                                className={cn(
                                    "min-w-[80px] justify-center",
                                    action.priority === "secondary" && "sm:mt-0",
                                )}
                            >
                                {action.label}
                            </Button>
                        ))}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
