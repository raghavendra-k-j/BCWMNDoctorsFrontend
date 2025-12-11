import { useTranslation } from "react-i18next";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import React from "react";
import { apptMgmtOldNamespace } from "@/i18n/namespaces";

interface AppointmentSlotInfoCompactProps {
    startsAt: Date;
    endsAt: Date;
    trailingActions?: React.ReactNode;
}

export function AppointmentSlotInfoCompact({ startsAt, endsAt, trailingActions }: AppointmentSlotInfoCompactProps) {
    const { t } = useTranslation(apptMgmtOldNamespace);

    return (
        <div className="px-4 py-3">
            <div className="flex items-start gap-4">
                <CalendarAvatar
                    date={startsAt}
                    sizeClass="size-12"
                    textSizeClass="text-lg"
                    className="rounded-lg"
                />
                <div className="flex-1">
                    <div className="text-xs text-secondary uppercase tracking-wide mb-0.5">
                        {t("labels.datetime")}
                    </div>
                    <div className="text-base-m font-medium">
                        {formatDate(startsAt)}
                    </div>
                    <div className="text-sm text-secondary">
                        <span>{formatTime(startsAt)}</span>
                        <span> - </span>
                        <span>{formatTime(endsAt)}</span>
                    </div>
                </div>
                {trailingActions && (
                    <div className="flex items-center gap-2">
                        {trailingActions}
                    </div>
                )}
            </div>
        </div>
    );
}

