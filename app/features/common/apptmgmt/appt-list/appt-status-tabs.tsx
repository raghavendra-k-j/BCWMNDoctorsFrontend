import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";

export interface StatusTabOption<T extends string> {
    label: string;
    value: T;
    count: number;
    colorClass: string;
    badgeClass: string;
}

export interface ApptStatusTabsProps<T extends string> {
    className?: string;
    tabs: StatusTabOption<T>[];
    activeTab: T;
    onTabChange: (status: T) => void;
}

export function ApptStatusTabs<T extends string>({
    className,
    tabs,
    activeTab,
    onTabChange
}: ApptStatusTabsProps<T>) {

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
                                    "group flex items-center justify-between gap-2 px-3 py-1.5 text-xs rounded-md transition-all duration-200 ease-out cursor-pointer min-w-[5rem]",
                                    !isActive ? "text-secondary font-medium hover:text-default" : item.colorClass
                                )}
                                type="button"
                            >
                                <span>{item.label}</span>
                                <span className={cn(
                                    "flex items-center justify-center text-[10px] leading-none px-1.5 py-0.5 rounded-full transition-colors font-semibold min-w-[1.25rem] text-center",
                                    !isActive ? "bg-neutral-200 text-secondary group-hover:bg-neutral-300 group-hover:text-default" : item.badgeClass
                                )}>
                                    {item.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}
