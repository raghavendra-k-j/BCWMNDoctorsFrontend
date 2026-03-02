"use client";

import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export type MeetingModalIconProps = {
    icon: ReactNode;
    /** Visual style variant */
    variant?: "default" | "warning" | "error";
    /** Additional class names */
    className?: string;
};

const variantStyles = {
    default: "bg-primary/10 text-primary border-primary/20",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    error: "bg-destructive/10 text-destructive border-destructive/20",
};

export function MeetingModalIcon({ icon, variant = "default", className }: MeetingModalIconProps) {
    return (
        <div className={cn(
            "size-16 rounded-full flex items-center justify-center p-3.5 mb-6 border",
            variantStyles[variant],
            className
        )}>
            {icon}
        </div>
    );
}
