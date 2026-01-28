import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { CalendarClock, Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";

interface ApptDateTimeViewProps {
    startsAt: Date;
    endsAt?: Date;
    lastRescheduleInfo?: LastRescheduleInfo;
    onViewRescheduleDetails?: () => void;
}

/**
 * Displays appointment date and time with optional reschedule history.
 * Code Review: COMPLETED
 */
export function ApptDateTimeView({ startsAt, endsAt, lastRescheduleInfo, onViewRescheduleDetails }: ApptDateTimeViewProps) {
    const { t } = useTranslation(apptBaseNamespace);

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

                    {lastRescheduleInfo && onViewRescheduleDetails && (
                        <button
                            onClick={onViewRescheduleDetails}
                            className="mt-2 text-xs text-primary font-medium hover:underline flex items-center gap-1"
                        >
                            <Info className="size-3.5" />
                            {t("actions.viewRescheduleDetails", { ns: apptBaseNamespace })}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
