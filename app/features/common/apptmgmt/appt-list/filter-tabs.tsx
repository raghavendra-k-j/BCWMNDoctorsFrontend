import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";

export interface FilterTabOption<T extends string> {
    label: string;
    value: T;
    count?: number;
    colorClass?: string;
    badgeClass?: string;
}

export interface FilterTabsProps<T extends string> {
    className?: string;
    tabs: FilterTabOption<T>[];
    activeTab: T;
    onTabChange: (value: T) => void;
}

export function FilterTabs<T extends string>({
    className,
    tabs,
    activeTab,
    onTabChange
}: FilterTabsProps<T>) {

    return (
        <Observer>
            {() => (
                <div className={cn("flex items-center p-1 bg-neutral-100 rounded-lg w-fit", className)}>
                    {tabs.map((item) => {
                        const isActive = activeTab === item.value;
                        return (
                            <button
                                key={item.value}
                                onClick={() => onTabChange(item.value)}
                                className={cn(
                                    "group flex items-center justify-between gap-2 px-2 py-1.5 text-xs rounded-md transition-all duration-200 ease-out cursor-pointer min-w-[5rem]",
                                    !isActive
                                        ? "text-secondary font-medium hover:text-default"
                                        : (item.colorClass || "bg-white shadow-sm ring-1 ring-black/5 font-bold text-primary-700")
                                )}
                                type="button"
                            >
                                <span className="whitespace-nowrap">{item.label}</span>
                                {item.count !== undefined && (
                                    <span className={cn(
                                        "flex items-center justify-center text-[10px] leading-none px-1.5 py-0.5 rounded-full transition-colors font-semibold min-w-[1.25rem] text-center",
                                        !isActive
                                            ? "bg-neutral-200 text-secondary group-hover:bg-neutral-300 group-hover:text-default"
                                            : (item.badgeClass || "bg-primary-100 text-primary-800")
                                    )}>
                                        {item.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}
