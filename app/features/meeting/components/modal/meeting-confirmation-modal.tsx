"use client";

import { Dialog } from "@/ui/components/dialog";
import type { ReactNode } from "react";
import { MeetingButton } from "../button";
import { MeetingModalActions } from "./meeting-modal-actions";
import { MeetingModalContent } from "./meeting-modal-content";
import { MeetingModalDescription } from "./meeting-modal-description";
import { MeetingModalIcon } from "./meeting-modal-icon";
import { MeetingModalTitle } from "./meeting-modal-title";

export type MeetingConfirmationModalProps = {
    /** Icon to display in the modal */
    icon?: ReactNode;
    /** Icon variant style */
    iconVariant?: "default" | "warning" | "error";
    /** Title text (already translated) */
    title: string;
    /** Description text (already translated) */
    description: string;
    /** Confirm button label */
    confirmButtonLabel: string;
    /** Cancel button label */
    cancelButtonLabel: string;
    /** Confirm button click handler */
    onConfirm: () => void;
    /** Cancel button click handler */
    onCancel: () => void;
    /** Button variant for confirm button */
    variant?: "default" | "destructive";
};

export function MeetingConfirmationModal({
    icon,
    iconVariant = "default",
    title,
    description,
    confirmButtonLabel,
    cancelButtonLabel,
    onConfirm,
    onCancel,
    variant = "default",
}: MeetingConfirmationModalProps) {
    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) onCancel(); }}>
            <MeetingModalContent
                showCloseButton={false}
                dismissible={false}
                onClose={onCancel}
            >
                {icon && (
                    <MeetingModalIcon icon={icon} variant={iconVariant} />
                )}

                <MeetingModalTitle>{title}</MeetingModalTitle>

                <MeetingModalDescription>
                    {description}
                </MeetingModalDescription>

                <MeetingModalActions>
                    <MeetingButton
                        size="lg"
                        variant={variant === "destructive" ? "destructive" : "default"}
                        onClick={onConfirm}
                    >
                        {confirmButtonLabel}
                    </MeetingButton>
                    <MeetingButton
                        size="lg"
                        variant="ghost"
                        onClick={onCancel}
                    >
                        {cancelButtonLabel}
                    </MeetingButton>
                </MeetingModalActions>
            </MeetingModalContent>
        </Dialog>
    );
}
