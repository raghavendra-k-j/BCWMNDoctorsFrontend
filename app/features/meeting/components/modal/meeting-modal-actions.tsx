"use client";

import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export type MeetingModalActionsProps = {
    children: ReactNode;
    /** Additional class names */
    className?: string;
};

export function MeetingModalActions({ children, className }: MeetingModalActionsProps) {
    return (
        <div className={cn("mt-8 flex flex-col w-full gap-3", className)}>
            {children}
        </div>
    );
}
