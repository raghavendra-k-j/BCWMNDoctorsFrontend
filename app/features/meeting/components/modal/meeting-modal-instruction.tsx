"use client";

import { cn } from "@/ui/utils/cn";
import { Info } from "lucide-react";
import type { ReactNode } from "react";

export type MeetingModalInstructionProps = {
    children: ReactNode;
    /** Additional class names */
    className?: string;
};

export function MeetingModalInstruction({ children, className }: MeetingModalInstructionProps) {
    return (
        <div className={cn(
            "mt-4 flex items-start gap-2 p-3 rounded-lg",
            "bg-(--meeting-hover) border border-(--meeting-border-default)",
            "text-sm text-(--meeting-text-secondary)",
            className
        )}>
            <Info className="size-4 shrink-0 mt-0.5 text-(--meeting-text-tertiary)" />
            <span>{children}</span>
        </div>
    );
}
