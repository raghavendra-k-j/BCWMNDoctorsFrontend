import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { ReadMore } from "@/ui/components/readmore";
import { CalendarClock, ChevronDown, ChevronUp, Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";

interface ApptDateTimeViewProps {
    startsAt: Date;
    endsAt?: Date;
    lastRescheduleInfo?: LastRescheduleInfo;
    onViewRescheduleHistory?: () => void;
}

/**
 * Displays appointment date and time with optional reschedule history.
 * Code Review: COMPLETED
 */
export function ApptDateTimeView({ startsAt, endsAt, lastRescheduleInfo, onViewRescheduleHistory }: ApptDateTimeViewProps) {
    const { t } = useTranslation(apptBaseNamespace);
    const [isRescheduleDetailsExpanded, setIsRescheduleDetailsExpanded] = useState(false);

    const dateStr = formatDate(startsAt);
    const timeStr = endsAt ? `${formatTime(startsAt)} - ${formatTime(endsAt)}` : formatTime(startsAt);

    return (
        <div className="@container/appt-datetime px-4 py-3">
            <div className="bg-primary-50/50 rounded-lg overflow-hidden flex">
                <div className="flex items-center justify-center w-16 shrink-0 bg-primary-100/50">
                    <CalendarClock className="size-6 text-primary-700" />
                </div>

                <div className="flex-1 px-4 py-3">
                    <div className="text-xs text-secondary uppercase tracking-wide mb-0.5">
                        {t("labels.apptTime", { ns: apptBaseNamespace })}
                    </div>

                    <div className="flex flex-col @sm/appt-datetime:flex-row @sm/appt-datetime:items-center @sm/appt-datetime:gap-2">
                        <div className="font-medium text-primary-700">
                            {dateStr}
                        </div>
                        <span className="hidden @sm/appt-datetime:inline text-primary-700">·</span>
                        <div className="font-medium text-primary-700">
                            {timeStr}
                        </div>
                    </div>

                    {lastRescheduleInfo && (
                        <>
                            <button
                                onClick={() => setIsRescheduleDetailsExpanded(!isRescheduleDetailsExpanded)}
                                className="mt-2 text-xs text-primary font-medium hover:underline flex items-center gap-1 cursor-pointer"
                            >
                                <Info className="size-3.5" />
                                {t("actions.viewRescheduleDetails", { ns: apptBaseNamespace })}
                                {isRescheduleDetailsExpanded ? (
                                    <ChevronUp className="size-3.5" />
                                ) : (
                                    <ChevronDown className="size-3.5" />
                                )}
                            </button>

                            {isRescheduleDetailsExpanded && (
                                <div className="mt-3 p-3 bg-neutral-50/50 rounded-md border border-neutral-200/50 text-sm">
                                    <div className="grid grid-cols-1 gap-2">
                                        {/* Previous Slot */}
                                        <div>
                                            <span className="text-xs text-secondary">
                                                {t("rescheduleDetails.previousSlot", { ns: apptBaseNamespace })}
                                            </span>
                                            <p className="font-medium text-default mt-0.5">
                                                {formatDate(lastRescheduleInfo.previousSlot.startsAt)} {t("labels.at", { ns: apptBaseNamespace })} {formatTime(lastRescheduleInfo.previousSlot.startsAt)} - {formatTime(lastRescheduleInfo.previousSlot.endsAt)}
                                            </p>
                                        </div>
                                        {/* Reschedule Reason */}
                                        {lastRescheduleInfo.rescheduleReason && (
                                            <div>
                                                <span className="text-xs text-secondary">
                                                    {t("rescheduleDetails.reason", { ns: apptBaseNamespace })}
                                                </span>
                                                <p className="font-medium text-default mt-0.5">
                                                    <ReadMore>{lastRescheduleInfo.rescheduleReason}</ReadMore>
                                                </p>
                                            </div>
                                        )}
                                        {/* Rescheduled At */}
                                        <div>
                                            <span className="text-xs text-secondary">
                                                {t("rescheduleDetails.rescheduledAt", { ns: apptBaseNamespace })}
                                            </span>
                                            <p className="font-medium text-default mt-0.5">
                                                {formatDate(lastRescheduleInfo.rescheduledAt)} {t("labels.at", { ns: apptBaseNamespace })} {formatTime(lastRescheduleInfo.rescheduledAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* View Full History Button */}
                                    {/* {onViewRescheduleHistory && (
                                        <button
                                            onClick={onViewRescheduleHistory}
                                            className="mt-3 text-xs text-primary font-medium hover:underline flex items-center gap-1 cursor-pointer"
                                        >
                                            <History className="size-3.5" />
                                            {t("actions.viewRescheduleHistory", { ns: apptBaseNamespace })}
                                        </button>
                                    )} */}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
