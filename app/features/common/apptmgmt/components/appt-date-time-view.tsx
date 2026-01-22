import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { CalendarClock, ChevronDown, ChevronUp, Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";

interface ApptDateTimeViewProps {
    startsAt: Date;
    endsAt?: Date;
    lastRescheduleInfo?: LastRescheduleInfo;
}

/**
 * Displays appointment date and time with optional reschedule history.
 */
export function ApptDateTimeView({ startsAt, endsAt, lastRescheduleInfo }: ApptDateTimeViewProps) {
    const { t } = useTranslation(apptBaseNamespace);
    const [isOpen, setIsOpen] = useState(false);

    const dateStr = formatDate(startsAt);
    const timeStr = endsAt ? `${formatTime(startsAt)} - ${formatTime(endsAt)}` : formatTime(startsAt);

    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {t("labels.apptTime", { ns: apptBaseNamespace })}
            </span>

            <div className="mt-2 bg-primary/10 rounded-lg p-3 flex items-center gap-3 border border-primary/20">
                <div className="flex items-center justify-center size-8 rounded-(--detail-icon-radius) bg-primary/15 shrink-0">
                    <CalendarClock className="size-4 text-primary-600" />
                </div>
                <div className="font-semibold text-sm text-primary-800">
                    {dateStr} <span className="text-primary-400 mx-1">|</span> {timeStr}
                </div>
            </div>

            <RescheduleInfo isOpen={isOpen} setIsOpen={setIsOpen} lastRescheduleInfo={lastRescheduleInfo} />
        </div>
    );
}

/**
 * Displays collapsible reschedule history with previous slot details.
 */
function RescheduleInfo({
    isOpen,
    setIsOpen,
    lastRescheduleInfo
}: {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    lastRescheduleInfo?: LastRescheduleInfo;
}) {
    const { t } = useTranslation(apptBaseNamespace);

    if (!lastRescheduleInfo) return null;

    const prevDate = formatDate(lastRescheduleInfo.previousSlot.startsAt);
    const prevTime = formatTime(lastRescheduleInfo.previousSlot.startsAt);
    
    const doctor = lastRescheduleInfo.previousSlot.doctorInfo;
    const doctorFullName = doctor.lastName ? `${doctor.firstName} ${doctor.lastName}` : doctor.firstName;

    return (
        <div className="mt-2 text-xs text-secondary">
            {/* Inline summary with view details */}
            <Info className="size-3.5 inline-block align-middle mr-1" />
            <span>
                {t("reschedule.summaryMessage", { 
                    ns: apptBaseNamespace,
                    previousDate: prevDate,
                    previousTime: prevTime
                })}
            </span>
            {" "}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-primary font-medium hover:underline cursor-pointer align-middle"
            >
                {t("actions.viewDetails", { ns: apptBaseNamespace })}
                {isOpen
                    ? <ChevronUp className="size-3 inline-block ml-0.5" />
                    : <ChevronDown className="size-3 inline-block ml-0.5" />
                }
            </button>

            {/* Expanded Details */}
            {isOpen && (
                <div className="mt-2 ml-5 pl-3 border-l-2 border-default space-y-1.5">
                    {/* Previous Doctor */}
                    <div>
                        <span className="text-secondary font-medium">
                            {t("labels.previousDoctor", { ns: apptBaseNamespace })}:
                        </span>
                        <span className="text-default ml-1">
                            {doctorFullName}
                        </span>
                    </div>

                    {/* Reason */}
                    {lastRescheduleInfo.rescheduleReason && (
                        <div>
                            <span className="text-secondary font-medium">
                                {t("labels.rescheduleReason", { ns: apptBaseNamespace })}:
                            </span>
                            <span className="text-default ml-1">
                                {lastRescheduleInfo.rescheduleReason}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}