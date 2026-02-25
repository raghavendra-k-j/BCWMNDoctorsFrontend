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
}

export function DateFilterTabs({
    className,
    activeTab,
    onTabChange,

}: DateFilterTabsProps) {
    const tabs: FilterTabOption<DateFilterType>[] = [
        { label: "Today's", value: DateFilterType.TODAY },
        { label: "Upcoming", value: DateFilterType.UPCOMING },
        { label: "Past", value: DateFilterType.PAST },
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
