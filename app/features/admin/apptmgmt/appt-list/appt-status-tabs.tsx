import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { ApptListTabStatus, useApptListStore } from "./store";

//#region Status Tabs

export function ApptStatusTabs({ className }: { className?: string }) {
    const store = useApptListStore();

    const getStatusColors = (status: ApptListTabStatus, isActive: boolean) => {
        if (!isActive) {
            return "text-secondary font-medium hover:text-default";
        }
        const baseActive = "bg-white shadow-sm ring-1 ring-black/5 font-bold";
        
        switch (status) {
            case ApptListTabStatus.TENTATIVE:
                return `${baseActive} text-amber-700`;
            case ApptListTabStatus.CONFIRMED:
                return `${baseActive} text-blue-700`;
            case ApptListTabStatus.COMPLETED:
                return `${baseActive} text-emerald-700`;
            case ApptListTabStatus.CANCELLED:
                return `${baseActive} text-red-700`;
            case ApptListTabStatus.ALL:
            default:
                return `${baseActive} text-primary-700`;
        }
    };

    const getBadgeColors = (status: ApptListTabStatus, isActive: boolean) => {
        if (!isActive) {
            return "bg-neutral-200 text-secondary group-hover:bg-neutral-300 group-hover:text-default";
        }
        switch (status) {
            case ApptListTabStatus.TENTATIVE:
                return "bg-amber-100 text-amber-800";
            case ApptListTabStatus.CONFIRMED:
                return "bg-blue-100 text-blue-800";
            case ApptListTabStatus.COMPLETED:
                return "bg-emerald-100 text-emerald-800";
            case ApptListTabStatus.CANCELLED:
                return "bg-red-100 text-red-800";
            case ApptListTabStatus.ALL:
            default:
                return "bg-primary-100 text-primary-800";
        }
    };

    /**
     * Gets the count for each tab status based on the API response.
     * - ALL: Sum of all status counts
     * - TENTATIVE: paymentPending count (derived status = PAYMENT_PENDING)
     * - CONFIRMED: confirmed count
     * - COMPLETED: completed count
     * - CANCELLED: cancelled + reservationExpired counts (both map to this tab)
     */
    const getCountForStatus = (status: ApptListTabStatus): number => {
        const counts = store.statusCounts;
        switch (status) {
            case ApptListTabStatus.ALL:
                return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired;
            case ApptListTabStatus.TENTATIVE:
                return counts.paymentPending;
            case ApptListTabStatus.CONFIRMED:
                return counts.confirmed;
            case ApptListTabStatus.COMPLETED:
                return counts.completed;
            case ApptListTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
            default:
                return 0;
        }
    };

    const tabs = [
        { label: "All", value: ApptListTabStatus.ALL },
        { label: "Tentative", value: ApptListTabStatus.TENTATIVE },
        { label: "Confirmed", value: ApptListTabStatus.CONFIRMED },
        { label: "Completed", value: ApptListTabStatus.COMPLETED },
        { label: "Cancelled", value: ApptListTabStatus.CANCELLED },
    ];

    return (
        <Observer>
            {() => (
                <div className={cn("flex items-center p-1 bg-neutral-100 rounded-lg w-fit", className)}>
                    {tabs.map((item) => {
                        const isActive = store.activeTabStatus === item.value;
                        const count = getCountForStatus(item.value);
                        return (
                            <button
                                key={item.value}
                                onClick={() => store.changeActiveTabStatus(item.value)}
                                className={cn(
                                    "group flex items-center justify-between gap-2 px-3 py-1.5 text-xs rounded-md transition-all duration-200 ease-out cursor-pointer min-w-[5rem]",
                                    getStatusColors(item.value, isActive)
                                )}
                                type="button"
                            >
                                <span>{item.label}</span>
                                <span className={cn(
                                    "flex items-center justify-center text-[10px] leading-none px-1.5 py-0.5 rounded-full transition-colors font-semibold min-w-[1.25rem] text-center",
                                    getBadgeColors(item.value, isActive)
                                )}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}
