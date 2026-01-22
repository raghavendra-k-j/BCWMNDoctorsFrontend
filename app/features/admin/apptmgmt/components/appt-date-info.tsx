import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { cn } from "@/ui/utils/cn";
import { differenceInMinutes } from "date-fns";
import { ChevronDown } from "lucide-react";
import React, { useState } from "react";
import { formatFullName } from "@/core/utils/name";
import { useTranslation } from "react-i18next";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";

interface ApptDateInfoProps {
    startsAt: Date;
    endsAt: Date;
    label: string;
    trailing?: React.ReactNode;
    /** Content to show in the expandable section */
    expandableContent?: React.ReactNode;
    showMoreLabel?: string;
    showLessLabel?: string;
}

export function ApptDateInfo({
    startsAt,
    endsAt,
    label,
    trailing,
    expandableContent,
    showMoreLabel = "Show details",
    showLessLabel = "Hide details",
    lastRescheduleInfo,
}: ApptDateInfoProps & { lastRescheduleInfo?: LastRescheduleInfo }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const durationMins = differenceInMinutes(endsAt, startsAt);

    return (
        <div className="flex flex-col">
            <div className="flex items-start gap-4 px-4 py-3">
                <CalendarAvatar
                    date={startsAt}
                    sizeClass="size-14"
                    textSizeClass="text-2xl"
                    className="rounded-lg"
                />
                <div className="flex-1">
                    <div className="text-xs text-secondary uppercase tracking-wide mb-0.5">
                        {label}
                    </div>
                    <div className="text-base-m font-semibold">
                        {formatDate(startsAt)}
                    </div>
                    <div className="text-sm text-secondary">
                        <span>{formatTime(startsAt)}</span>
                        <span> - </span>
                        <span>{formatTime(endsAt)}</span>
                        <span className="ml-1">({durationMins} mins)</span>
                    </div>

                    {/* Show more/less toggle button */}
                    {(expandableContent || lastRescheduleInfo) && (
                        <button
                            type="button"
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer"
                        >
                            <span>{isExpanded ? showLessLabel : showMoreLabel}</span>
                            <ChevronDown
                                className={cn(
                                    "size-3.5 transition-transform duration-200",
                                    isExpanded && "rotate-180"
                                )}
                            />
                        </button>
                    )}
                </div>
                {trailing && <div className="shrink-0">{trailing}</div>}
            </div>

            {/* Expandable content section */}
            {(expandableContent || lastRescheduleInfo) && (
                <div
                    className={cn(
                        "grid transition-all duration-200 ease-out",
                        isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                >
                    <div className="overflow-hidden">
                        <div className="px-4 pb-3 pt-1 ml-[72px]">
                            {expandableContent}
                            {lastRescheduleInfo && <RescheduleInfoSection lastRescheduleInfo={lastRescheduleInfo} />}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function RescheduleInfoSection({ lastRescheduleInfo }: { lastRescheduleInfo: LastRescheduleInfo }) {
    const { t } = useTranslation(apptMgmtNamespace);
    const previousSlot = lastRescheduleInfo.previousSlot;
    const previousDoctor = previousSlot.doctorInfo;

    return (
        <div className="space-y-3 pt-2">
            {/* Previous Slot Info */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.previousSlot')}
                </div>
                <div className="text-sm">
                    <span className="font-medium text-default">{formatDate(previousSlot.startsAt)}</span>
                    <span className="text-secondary ml-1">
                        • {formatTime(previousSlot.startsAt)} - {formatTime(previousSlot.endsAt)}
                    </span>
                </div>
            </div>

            {/* Previous Doctor (if different) */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.previousDoctor')}
                </div>
                <div className="text-sm font-medium text-default">
                    {formatFullName(previousDoctor.firstName, previousDoctor.lastName)}
                </div>
            </div>

            {/* Reschedule Reason */}
            {lastRescheduleInfo.rescheduleReason && (
                <div className="flex flex-col gap-0.5">
                    <div className="text-xs text-secondary uppercase tracking-wide">
                        {t('labels.lastReschedule.reason')}
                    </div>
                    <div className="text-sm text-default">{lastRescheduleInfo.rescheduleReason}</div>
                </div>
            )}

            {/* Rescheduled At */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.rescheduledAt')}
                </div>
                <div className="text-sm text-secondary">
                    {formatDate(lastRescheduleInfo.rescheduledAt)} at {formatTime(lastRescheduleInfo.rescheduledAt)}
                </div>
            </div>
        </div>
    );
}
