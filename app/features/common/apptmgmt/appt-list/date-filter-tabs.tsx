import { FilterTabs, type FilterTabOption } from "./filter-tabs";

export enum DateFilterType {
    TODAY = "TODAY",
    UPCOMING = "UPCOMING",
    PAST = "PAST"
}

interface DateFilterTabsProps {
    className?: string;
    activeTab: DateFilterType | null;
    onTabChange: (value: DateFilterType) => void;
    counts?: Partial<Record<DateFilterType, number>>;
}

export function DateFilterTabs({
    className,
    activeTab,
    onTabChange,
    counts
}: DateFilterTabsProps) {
    const tabs: FilterTabOption<DateFilterType>[] = [
        { label: "Today's", value: DateFilterType.TODAY, count: counts?.[DateFilterType.TODAY] },
        { label: "Upcoming", value: DateFilterType.UPCOMING, count: counts?.[DateFilterType.UPCOMING] },
        { label: "Past", value: DateFilterType.PAST, count: counts?.[DateFilterType.PAST] },
    ];

    return (
        <FilterTabs
            className={className}
            tabs={tabs}
            activeTab={activeTab || ('' as any)}
            onTabChange={onTabChange}
        />
    );
}
