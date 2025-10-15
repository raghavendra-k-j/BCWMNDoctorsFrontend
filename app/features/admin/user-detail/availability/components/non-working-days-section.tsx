import { AppError } from "@/core/error/app-error";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { EasyPagination } from "@/ui/components/pagination";
import { XCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useUserAvailabilityStore } from "../context";
import { NonWorkingDayCard } from "./non-working-day-card";
import { AddNonAvailabilityDrawer } from "./add-non-availability-drawer";

export function NonWorkingDaysSection() {
    const store = useUserAvailabilityStore();

    return (
        <Observer>
            {() => {
                if (store.nonWorkingDaysState.isLoading) {
                    return (
                        <div className="py-12">
                            <Center><Spinner /></Center>
                        </div>
                    );
                }

                if (store.nonWorkingDaysState.isError) {
                    const appError = AppError.fromAny(store.nonWorkingDaysState.error);
                    return (
                        <div className="py-6">
                            <EasyRetriableErrorState
                                error={appError}
                                onClickRetry={() => store.loadNonWorkingDays()}
                            />
                        </div>
                    );
                }

                if (!store.nonWorkingDaysState.isLoaded) {
                    return null;
                }

                const items = store.nonWorkingDaysItems;
                const pageInfo = store.nonWorkingDaysPageInfo;

                return (
                    <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-strong">Non-Working Days</h3>
                                <p className="text-sm text-secondary mt-0.5">
                                    Manage holidays, leaves, and clinic closures
                                </p>
                            </div>
                            <AddNonAvailabilityDrawer />
                        </div>

                        {/* Content */}
                        {items.length === 0 ? (
                            <div className="text-center py-12 bg-surface border border-default rounded-lg">
                                <XCircle className="size-12 text-secondary mx-auto mb-3" />
                                <h4 className="text-base-m font-medium text-default mb-2">
                                    No Non-Working Days
                                </h4>
                                <p className="text-sm text-secondary mb-4">
                                    Add holidays, leaves, or clinic closure dates
                                </p>
                                <AddNonAvailabilityDrawer />
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {items.map((item) => (
                                        <NonWorkingDayCard key={item.id} item={item} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pageInfo && pageInfo.totalPages > 1 && (
                                    <div className="flex justify-center pt-4">
                                        <EasyPagination
                                            totalPages={pageInfo.totalPages}
                                            currentPage={pageInfo.currentPage}
                                            onPageChange={(page) => store.changeNonWorkingDaysPage(page)}
                                        />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
