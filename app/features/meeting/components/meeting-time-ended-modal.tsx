"use client";

import { meetingNamespace } from "@/i18n/namespaces";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/ui/components/dialog";
import { cn } from "@/ui/utils/cn";
import { Calendar, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatApptDateTime } from "../ui-utils";
import { MeetingButton } from "./button";

export function MeetingTimeEndedModal({
    startsAt,
    endsAt,
    onContinue,
    onEndCall,
    isOpen
}: {
    startsAt: Date;
    endsAt: Date;
    onContinue: () => void;
    onEndCall: () => void;
    isOpen: boolean;
}) {
    const { t } = useTranslation([meetingNamespace]);

    if (!isOpen) return null;

    const startInfo = formatApptDateTime(startsAt);
    const endInfo = formatApptDateTime(endsAt);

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
                        <Clock className="size-8" aria-hidden="true" />
                    </div>

                    {/* Title */}
                    <DialogTitle className="text-xl font-semibold text-(--meeting-text-strong) mb-3 tracking-normal">
                        {t("modals.timeEnded.title")}
                    </DialogTitle>

                    {/* Description */}
                    <DialogDescription className="text-sm text-(--meeting-text-secondary) leading-relaxed max-w-[340px] mb-6">
                        {t("modals.timeEnded.description")}
                    </DialogDescription>

                    {/* Scheduled Time Box */}
                    <div className="w-full bg-(--meeting-hover) border border-(--meeting-surface-border) rounded-(--meeting-radius-md) p-4 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-(--meeting-radius-sm) bg-(--meeting-hover) text-(--meeting-text-secondary)">
                                <Calendar className="size-4" />
                            </div>
                            <div className="flex flex-col items-start min-w-0">
                                <span className="text-xs text-(--meeting-text-tertiary) font-medium mb-0.5">
                                    {t("modals.timeEnded.scheduledTimeLabel")}
                                </span>
                                <span className="text-sm text-(--meeting-text-default) font-semibold truncate">
                                    {startInfo.formattedDate} • {startInfo.formattedTime} – {endInfo.formattedTime}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 w-full">
                        <MeetingButton
                            size="lg"
                            variant="secondary"
                            onClick={onContinue}
                            className="flex-1"
                        >
                            {t("modals.timeEnded.continueBtn")}
                        </MeetingButton>
                        <MeetingButton
                            size="lg"
                            variant="destructive"
                            onClick={onEndCall}
                            className="flex-1"
                        >
                            {t("modals.timeEnded.endCallBtn")}
                        </MeetingButton>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
