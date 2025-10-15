import { AppError } from "@/core/error/app-error";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { EasyPagination } from "@/ui/components/pagination";
import { Calendar } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useUserAvailabilityStore } from "../context";
import { AvailabilityCard } from "./availability-card";
import { AddAvailabilityDrawer } from "./add-availability-drawer";

export function AvailabilitySection() {
    const store = useUserAvailabilityStore();

    return (
        <Observer>
            {() => {
                if (store.availabilityState.isLoading) {
                    return (
                        <div className="py-12">
                            <Center><Spinner /></Center>
                        </div>
                    );
                }

                if (store.availabilityState.isError) {
                    const appError = AppError.fromAny(store.availabilityState.error);
                    return (
                        <div className="py-6">
                            <EasyRetriableErrorState
                                error={appError}
                                onClickRetry={() => store.loadAvailability()}
                            />
                        </div>
                    );
                }

                if (!store.availabilityState.isLoaded) {
                    return null;
                }

                const items = store.availabilityItems;
                const pageInfo = store.availabilityPageInfo;

                return (
                    <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-strong">Weekly Schedule</h3>
                                <p className="text-sm text-secondary mt-0.5">
                                    Manage doctor availability and appointment slots
                                </p>
                            </div>
                            <AddAvailabilityDrawer />
                        </div>

                        {/* Content */}
                        {items.length === 0 ? (
                            <div className="text-center py-12 bg-surface border border-default rounded-lg">
                                <Calendar className="size-12 text-secondary mx-auto mb-3" />
                                <h4 className="text-base-m font-medium text-default mb-2">
                                    No Availability Set
                                </h4>
                                <p className="text-sm text-secondary mb-4">
                                    Set up your weekly availability schedule to start accepting appointments
                                </p>
                                <AddAvailabilityDrawer />
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {items.map((item) => (
                                        <AvailabilityCard key={item.id} item={item} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pageInfo && pageInfo.totalPages > 1 && (
                                    <div className="flex justify-center pt-4">
                                        <EasyPagination
                                            totalPages={pageInfo.totalPages}
                                            currentPage={pageInfo.currentPage}
                                            onPageChange={(page) => store.changeAvailabilityPage(page)}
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
