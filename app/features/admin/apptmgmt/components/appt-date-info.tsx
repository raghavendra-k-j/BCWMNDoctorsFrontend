import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { cn } from "@/ui/utils/cn";
import { differenceInMinutes } from "date-fns";
import { ChevronDown } from "lucide-react";
import React, { useState } from "react";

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
}: ApptDateInfoProps) {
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
                    {expandableContent && (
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
            {expandableContent && (
                <div
                    className={cn(
                        "grid transition-all duration-200 ease-out",
                        isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                >
                    <div className="overflow-hidden">
                        <div className="px-4 pb-3 pt-1 ml-[72px]">
                            {expandableContent}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
