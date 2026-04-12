import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Observer } from "mobx-react-lite";

import { ApptMobileCard } from "./mobile-card";
import type { ApptListStore } from "./store";

// ─── Props ───────────────────────────────────────────────────────────────────

interface MobileApptListProps {
    store: ApptListStore;
    onViewAppt: (id: string) => void;
}

// ─── Main List Component ─────────────────────────────────────────────────────

export function MobileApptList({ store, onViewAppt }: MobileApptListProps) {
    return (
        <Observer>
            {() => {
                // Loading skeleton (only on initial load)
                if (store.apptsListState.isLoading) {
                    return <MobileApptListSkeleton />;
                }

                // Error state
                if (store.apptsListState.isError) {
                    return (
                        <div className="flex flex-col items-center justify-center h-48 gap-3 p-6 text-center">
                            <p className="text-sm text-destructive font-medium">Failed to load appointments</p>
                            <button
                                type="button"
                                onClick={() => store.loadAppts()}
                                className="text-sm text-primary underline"
                            >
                                Try again
                            </button>
                        </div>
                    );
                }

                // Loaded state
                if (store.apptsListState.isLoaded) {
                    const appts = store.apptsListState.value.content;

                    if (!appts.length) {
                        return (
                            <div className="flex flex-col items-center justify-center h-48 gap-2 text-secondary">
                                <Calendar className="size-8 text-gray-300" />
                                <p className="text-sm">No appointments found</p>
                            </div>
                        );
                    }

                    return (
                        <div className="flex flex-col">
                            {/* Card list with spacing */}
                            <div className="px-4 pt-3 space-y-3">
                                {appts.map((appt) => (
                                    <ApptMobileCard
                                        key={appt.apptId}
                                        appt={appt}
                                        isLive={store.isApptLive(appt.apptId)}
                                        onViewAppt={onViewAppt}
                                        onUploadReports={(id) => store.navigateToUploadReport(id)}
                                    />
                                ))}
                            </div>

                            {/* Simple Prev/Next pagination */}
                            <MobilePagination store={store} />
                        </div>
                    );
                }

                return null;
            }}
        </Observer>
    );
}

// ─── Pagination ──────────────────────────────────────────────────────────────

function MobilePagination({ store }: { store: ApptListStore }) {
    return (
        <Observer>
            {() => {
                const currentPage = store.currentPage;
                const pageSize = store.pageSize;
                const total = store.totalElements;

                if (total === 0) return null;

                const startItem = currentPage * pageSize + 1;
                const endItem = Math.min((currentPage + 1) * pageSize, total);
                const hasPrev = currentPage > 0;
                const hasNext = store.hasMorePages;

                return (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        {/* Count text */}
                        <span className="text-xs text-secondary">
                            {startItem}–{endItem} of {total}
                        </span>

                        {/* Prev / Next buttons */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!hasPrev}
                                onClick={() => store.changePageNumber(currentPage - 1)}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                                           bg-gray-100 text-gray-700 active:bg-gray-200
                                           disabled:opacity-40 disabled:pointer-events-none"
                            >
                                <ChevronLeft className="size-3.5" />
                                Prev
                            </button>
                            <button
                                type="button"
                                disabled={!hasNext}
                                onClick={() => store.changePageNumber(currentPage + 1)}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                                           bg-gray-100 text-gray-700 active:bg-gray-200
                                           disabled:opacity-40 disabled:pointer-events-none"
                            >
                                Next
                                <ChevronRight className="size-3.5" />
                            </button>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function MobileApptListSkeleton() {
    return (
        <div className="px-4 pt-3 space-y-3">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 animate-pulse">
                    <div className="flex gap-3 items-center">
                        <div className="size-10 rounded-full bg-gray-200 shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-32" />
                            <div className="h-3 bg-gray-100 rounded w-20" />
                        </div>
                    </div>
                    <div className="mt-2 h-3 bg-gray-100 rounded w-48" />
                    <div className="mt-2 flex gap-1.5">
                        <div className="h-5 bg-gray-200 rounded-full w-16" />
                        <div className="h-5 bg-gray-100 rounded-full w-12" />
                        <div className="h-5 bg-gray-100 rounded-full w-14" />
                    </div>
                </div>
            ))}
        </div>
    );
}
