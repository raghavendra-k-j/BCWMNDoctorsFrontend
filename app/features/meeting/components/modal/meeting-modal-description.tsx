"use client";

import { DialogDescription } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export type MeetingModalDescriptionProps = {
    children: ReactNode;
    /** Additional class names */
    className?: string;
};

export function MeetingModalDescription({ children, className }: MeetingModalDescriptionProps) {
    return (
        <DialogDescription className={cn(
            "text-sm text-(--meeting-text-secondary) leading-relaxed max-w-[340px]",
            className
        )}>
            {children}
        </DialogDescription>
    );
}
