"use client";

import { meetingNamespace } from "@/i18n/namespaces";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { UserX } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MEETING_CONST } from "../constants";
import { MeetingButton } from "./button";

/**
 * Modal shown when user has been alone in the meeting for too long.
 * Offers options to leave the meeting or keep waiting.
 */
export function NoParticipantsWarningModal({
    isOpen,
    onLeave,
    onKeepWaiting
}: {
    isOpen: boolean;
    onLeave: () => void;
    onKeepWaiting: () => void;
}) {
    const { t } = useTranslation([meetingNamespace]);

    if (!isOpen) return null;

    const waitingMinutes = Math.floor(MEETING_CONST.ALONE_WARNING_TIME / 60000);

    return (
        <Dialog open={true}>
            <DialogContent
                overlayClassName="bg-(--meeting-modal-overlay-bg)"
                className={cn(
                    "relative max-w-[420px] gap-0 p-8",
                    "bg-(--meeting-surface) border-(--meeting-surface-border)",
                    "rounded-(--meeting-radius-lg)",
                    "shadow-(--meeting-modal-shadow)"
                )}
                onEscapeKeyDown={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <div className="flex flex-col items-center text-center">
                    {/* Icon */}
                    <div className="size-16 rounded-full flex items-center justify-center p-3.5 mb-6 bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        <UserX className="size-8" aria-hidden="true" />
                    </div>

                    {/* Title */}
                    <DialogTitle className="text-xl font-semibold text-(--meeting-text-strong) mb-3 tracking-normal">
                        {t("modals.noParticipants.title")}
                    </DialogTitle>

                    {/* Description */}
                    <DialogDescription className="text-sm text-(--meeting-text-secondary) leading-relaxed max-w-[340px] mb-8">
                        {t("modals.noParticipants.description", { minutes: waitingMinutes })}
                    </DialogDescription>

                    {/* Actions */}
                    <div className="flex gap-3 w-full">
                        <MeetingButton
                            size="lg"
                            variant="secondary"
                            onClick={onKeepWaiting}
                            className="flex-1"
                        >
                            {t("modals.noParticipants.keepWaitingBtn")}
                        </MeetingButton>
                        <MeetingButton
                            size="lg"
                            variant="destructive"
                            onClick={onLeave}
                            className="flex-1"
                        >
                            {t("modals.noParticipants.leaveBtn")}
                        </MeetingButton>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
