"use client";

import { DialogContent } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";
import { MeetingModalCloseButton } from "./meeting-modal-close-button";

export type MeetingModalContentProps = {
    children: ReactNode;
    /** Shows close button in top-right corner */
    showCloseButton?: boolean;
    /** Allows closing via escape key and clicking outside */
    dismissible?: boolean;
    /** Called when modal is closed */
    onClose?: () => void;
    /** Additional class names */
    className?: string;
};

export function MeetingModalContent({
    children,
    showCloseButton = false,
    dismissible = false,
    onClose,
    className,
}: MeetingModalContentProps) {
    return (
        <DialogContent
            overlayClassName="bg-(--meeting-modal-overlay-bg)"
            className={cn(
                "relative max-w-[420px] gap-0 p-8",
                "bg-(--meeting-surface) border-(--meeting-appbar-border) rounded-2xl",
                "shadow-(--meeting-modal-shadow)",
                className
            )}
            onEscapeKeyDown={dismissible ? undefined : (e) => e.preventDefault()}
            onPointerDownOutside={dismissible ? undefined : (e) => e.preventDefault()}
        >
            {showCloseButton && <MeetingModalCloseButton />}
            <div className="flex flex-col items-center text-center">
                {children}
            </div>
        </DialogContent>
    );
}
