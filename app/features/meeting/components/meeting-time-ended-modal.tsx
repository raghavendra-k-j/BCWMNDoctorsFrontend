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
                overlayClassName="bg-black/60"
                className={cn(
                    `relative max-w-[420px] gap-0 p-8
                     bg-[#1e1f20] border-white/10 rounded-2xl
                     shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8),0_10px_20px_-10px_rgba(0,0,0,0.6)]`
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
                    <DialogTitle className="text-xl font-semibold text-white mb-3 tracking-normal">
                        {t("time_expired_toast_title")}
                    </DialogTitle>

                    {/* Description */}
                    <DialogDescription className="text-sm text-gray-400 leading-relaxed max-w-[340px] mb-6">
                        {t("time_expired_toast_description")}
                    </DialogDescription>

                    {/* Scheduled Time Box */}
                    <div className="w-full bg-white/5 border border-white/10 rounded-xl p-4 mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-white/5 text-gray-400">
                                <Calendar className="size-4" />
                            </div>
                            <div className="flex flex-col items-start min-w-0">
                                <span className="text-xs text-gray-500 font-medium mb-0.5">
                                    {t("time_expired_toast_scheduled_time_label")}
                                </span>
                                <span className="text-sm text-gray-200 font-semibold truncate">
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
                            {t("time_expired_toast_btn_continue")}
                        </MeetingButton>
                        <MeetingButton
                            size="lg"
                            variant="destructive"
                            onClick={onEndCall}
                            className="flex-1"
                        >
                            {t("time_expired_toast_btn_end_call")}
                        </MeetingButton>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
