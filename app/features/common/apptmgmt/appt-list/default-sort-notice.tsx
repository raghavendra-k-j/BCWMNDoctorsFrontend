import { DateFilterType } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { cn } from "@/ui/utils/cn";
import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";

type DefaultSortNoticeMode = "doctor" | "staff" | "patient";

type DefaultSortNoticeProps = {
    activeTab: DateFilterType | null;
    mode: DefaultSortNoticeMode;
    hasExplicitSort: boolean;
    className?: string;
};

function getNoticeCopy(activeTab: DateFilterType | null, mode: DefaultSortNoticeMode) {
    const isPresetTab = activeTab === DateFilterType.TODAY
        || activeTab === DateFilterType.UPCOMING
        || activeTab === DateFilterType.PAST;

    if (!isPresetTab) {
        return null;
    }

    if (mode === "staff") {
        return {
            field: "Created At",
            direction: "Newest first",
            isAscending: false,
        };
    }

    const isPast = activeTab === DateFilterType.PAST;
    return {
        field: "Appointment Date",
        direction: isPast ? "Latest first" : "Earliest first",
        isAscending: !isPast,
    };
}

export function DefaultSortNotice({
    activeTab,
    mode,
    hasExplicitSort,
    className,
}: DefaultSortNoticeProps) {
    if (hasExplicitSort) {
        return null;
    }

    const notice = getNoticeCopy(activeTab, mode);
    if (!notice) {
        return null;
    }

    const Icon = notice.isAscending ? ArrowUpNarrowWide : ArrowDownWideNarrow;

    return (
        <div
            className={cn(
                "mx-4 mt-2 inline-flex items-center gap-2 rounded-md border border-primary/15 bg-primary/5 px-3 py-2 text-xs text-secondary",
                className,
            )}
        >
            <Icon className="size-3.5 text-primary" />
            <span>
                Default sort for this tab: <span className="font-medium text-foreground">{notice.field}</span>, {notice.direction.toLowerCase()}.
            </span>
        </div>
    );
}
