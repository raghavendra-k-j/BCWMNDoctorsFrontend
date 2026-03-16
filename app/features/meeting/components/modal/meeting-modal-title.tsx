"use client";

import { DialogTitle } from "@/ui/components/dialog";
import type { ReactNode } from "react";

export type MeetingModalTitleProps = {
    children: ReactNode;
};

export function MeetingModalTitle({ children }: MeetingModalTitleProps) {
    return (
        <DialogTitle className="text-xl font-semibold text-(--meeting-text-strong) mb-3 tracking-normal">
            {children}
        </DialogTitle>
    );
}
