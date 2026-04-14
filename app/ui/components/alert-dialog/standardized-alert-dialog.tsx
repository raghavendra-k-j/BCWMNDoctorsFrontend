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

export type StandardizedAlertVariant = "warning" | "danger" | "info" | "default";

export interface StandardizedAlertAction {
    label: string;
    priority: "primary" | "secondary";
    onClick: () => void | Promise<void>;
    loading?: boolean;
    disabled?: boolean;
}

export interface StandardizedAlertDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    variant?: StandardizedAlertVariant;
    icon?: LucideIcon;
    title: string;
    subtitle?: string;
    children?: React.ReactNode;
    actions: StandardizedAlertAction[];
    className?: string;
}

const VARIANT_CONFIG: Record<
    StandardizedAlertVariant,
    {
        defaultIcon: LucideIcon;
        mediaBgVar: string;
        iconColorClass: string;
        primaryButtonVariant: React.ComponentProps<typeof Button>["variant"];
    }
> = {
    warning: {
        defaultIcon: AlertTriangle,
        mediaBgVar: "var(--dialog-media-bg-warning)",
        iconColorClass: "text-amber-600",
        primaryButtonVariant: "default",
    },
    danger: {
        defaultIcon: ShieldAlert,
        mediaBgVar: "var(--dialog-media-bg-danger)",
        iconColorClass: "text-red-600",
        primaryButtonVariant: "destructive",
    },
    info: {
        defaultIcon: Info,
        mediaBgVar: "var(--dialog-media-bg-info)",
        iconColorClass: "text-primary-600",
        primaryButtonVariant: "default",
    },
    default: {
        defaultIcon: Info,
        mediaBgVar: "var(--dialog-media-bg-default)",
        iconColorClass: "text-neutral-500",
        primaryButtonVariant: "default",
    },
};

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

    const sortedActions = React.useMemo(
        () =>
            [...actions].sort((a, b) => {
                if (a.priority === "secondary" && b.priority === "primary") return -1;
                if (a.priority === "primary" && b.priority === "secondary") return 1;
                return 0;
            }),
        [actions],
    );

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent
                className={cn(
                    "max-w-md overflow-hidden p-0 gap-0 rounded-lg",
                    "flex flex-col max-h-[85dvh]",
                    className,
                )}
            >
                <AlertDialogHeader
                    className={cn(
                        "shrink-0 space-y-0",
                        "grid grid-cols-1 sm:grid-cols-[auto_1fr]",
                        "gap-x-4 gap-y-0.5",
                        "px-5 pt-5 pb-4",
                    )}
                >
                    <div
                        className={cn(
                            "flex items-center justify-center",
                            "mb-3 sm:mb-0",
                            "sm:row-span-2 sm:self-start",
                        )}
                        style={{
                            width: "var(--dialog-icon-size)",
                            height: "var(--dialog-icon-size)",
                            borderRadius: "var(--dialog-icon-radius)",
                            backgroundColor: config.mediaBgVar,
                        }}
                        aria-hidden
                    >
                        <IconComponent
                            className={config.iconColorClass}
                            style={{
                                width: "var(--dialog-icon-inner-size)",
                                height: "var(--dialog-icon-inner-size)",
                            }}
                        />
                    </div>

                    <AlertDialogTitle
                        className="text-default tracking-tight self-end"
                        style={{
                            fontSize: "var(--dialog-title-font-size)",
                            fontWeight: "var(--dialog-title-font-weight)",
                            lineHeight: "var(--dialog-title-line-height)",
                        }}
                    >
                        {title}
                    </AlertDialogTitle>

                    {subtitle && (
                        <AlertDialogDescription
                            className="text-secondary self-start"
                            style={{
                                fontSize: "var(--dialog-body-font-size)",
                                lineHeight: "var(--dialog-body-line-height)",
                            }}
                        >
                            {subtitle}
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>

                {children && (
                    <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4">
                        {children}
                    </div>
                )}

                <AlertDialogFooter className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0">
                    {sortedActions.map((action, index) => (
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
                        >
                            {action.label}
                        </Button>
                    ))}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
