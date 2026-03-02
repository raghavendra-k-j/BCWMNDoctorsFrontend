"use client";

import { meetingNamespace } from "@/i18n/namespaces";
import { Dialog } from "@/ui/components/dialog";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../button";
import { MeetingModalActions } from "./meeting-modal-actions";
import { MeetingModalContent } from "./meeting-modal-content";
import { MeetingModalDescription } from "./meeting-modal-description";
import { MeetingModalInstruction } from "./meeting-modal-instruction";
import { MeetingModalTitle } from "./meeting-modal-title";

export type MeetingModalProps = {
    /** Icon to display in the modal (usually wrapped in MeetingModalIcon) */
    icon: ReactNode;
    /** Translation key for title */
    titleKey: string;
    /** Translation key for description */
    descriptionKey: string;
    /** Translation key for button */
    buttonKey: string;
    /** Button click handler */
    buttonAction: () => void;
       /** Button variant */
    buttonVariant?: "default" | "secondary" | "destructive" | "ghost" | "outline";
    /** Shows close button and allows escape/outside click */
    dismissible?: boolean;
    /** Called when modal is closed via close button/escape/outside click */
    onClose?: () => void;
    /** Optional instruction text to display below description */
    instructionKey?: string;
};

export function MeetingModal({
    icon,
    titleKey,
    descriptionKey,
    buttonKey,
    buttonAction,
    buttonVariant = "default",
    dismissible = false,
    onClose,
    instructionKey,
}: MeetingModalProps) {
    const { t } = useTranslation([meetingNamespace]);

    return (
        <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen && onClose) onClose(); }}>
            <MeetingModalContent
                showCloseButton={dismissible}
                dismissible={dismissible}
                onClose={onClose}
            >
                {icon}

                <MeetingModalTitle>{t(titleKey)}</MeetingModalTitle>

                <MeetingModalDescription>
                    {t(descriptionKey)}
                </MeetingModalDescription>

                {instructionKey && (
                    <MeetingModalInstruction>
                        {t(instructionKey)}
                    </MeetingModalInstruction>
                )}

                <MeetingModalActions>
                    <MeetingButton
                        size="lg"
                        variant={buttonVariant}
                        onClick={buttonAction}
                    >
                        {t(buttonKey)}
                    </MeetingButton>
                </MeetingModalActions>
            </MeetingModalContent>
        </Dialog>
    );
}
