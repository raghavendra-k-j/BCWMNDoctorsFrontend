import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { MobileDoctorSlotCard } from "./mobile-doctor-slot-card";
import type { AppError } from "@/core/error/app-error";

// ─── Props ───────────────────────────────────────────────────────────────────

export interface MobileDoctorSlotListProps {
    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => AppError;
    getItems: () => DoctorSlotListItem[];

    hasSearchOrFilters?: () => boolean;

    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSlotSelected: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isDoctorSelected: (item: DoctorSlotListItem) => boolean;

    currentPage: () => number;
    totalItems: () => number;
    onPageChange: (pageNumber: number) => void;
    pageSize: () => number;

    onRetry: () => void;
}

// ─── Main List Component ─────────────────────────────────────────────────────

export function MobileDoctorSlotList(props: MobileDoctorSlotListProps) {
    return (
        <Observer>
            {() => {
                // Loading skeleton
                if (props.isInit() || props.isLoading()) {
                    return <MobileSlotListSkeleton />;
                }

                // Error state
                if (props.isError()) {
                    return (
                        <div className="flex flex-col items-center justify-center h-48 gap-3 p-6 text-center">
                            <p className="text-sm text-destructive font-medium">Failed to load available slots</p>
                            <button
                                type="button"
                                onClick={props.onRetry}
                                className="text-sm text-primary underline"
                            >
                                Try again
                            </button>
                        </div>
                    );
                }

                // Loaded state
                if (props.isLoaded()) {
                    return <MobileSlotListLoaded {...props} />;
                }

                return null;
            }}
        </Observer>
    );
}

// ─── Loaded State ────────────────────────────────────────────────────────────

function MobileSlotListLoaded(props: MobileDoctorSlotListProps) {
    const { t } = useTranslation([apptMgmtNamespace]);

    return (
        <Observer>
            {() => {
                const items = props.getItems();

                if (!items.length) {
                    const message = props.hasSearchOrFilters?.()
                        ? t('slotSelection.empty.withSearch')
                        : t('slotSelection.empty.default');

                    return (
                        <div className="flex flex-col items-center justify-center h-48 gap-2 text-secondary">
                            <Calendar className="size-8 text-gray-300" />
                            <p className="text-sm">{message}</p>
                        </div>
                    );
                }

                return (
                    <div className="flex flex-col">
                        {/* Card list */}
                        <div className="px-4 pt-3 pb-2 space-y-3">
                            {items.map((item) => (
                                <MobileDoctorSlotCard
                                    key={item.doctor.doctorId}
                                    item={item}
                                    onSlotSelect={props.onSlotSelect}
                                    isSlotSelected={props.isSlotSelected}
                                    isDoctorSelected={props.isDoctorSelected}
                                />
                            ))}
                        </div>

                        {/* Pagination */}
                        <MobileSlotPagination
                            currentPage={props.currentPage}
                            totalItems={props.totalItems}
                            pageSize={props.pageSize}
                            onPageChange={props.onPageChange}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}

// ─── Pagination ──────────────────────────────────────────────────────────────

function MobileSlotPagination({
    currentPage,
    totalItems,
    pageSize,
    onPageChange,
}: {
    currentPage: () => number;
    totalItems: () => number;
    pageSize: () => number;
    onPageChange: (page: number) => void;
}) {
    return (
        <Observer>
            {() => {
                const page = currentPage();
                const total = totalItems();
                const size = pageSize();

                if (total === 0) return null;

                const startItem = page * size + 1;
                const endItem = Math.min((page + 1) * size, total);
                const hasPrev = page > 0;
                const hasNext = endItem < total;

                return (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                        <span className="text-xs text-secondary">
                            {startItem}–{endItem} of {total}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!hasPrev}
                                onClick={() => onPageChange(page - 1)}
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
                                onClick={() => onPageChange(page + 1)}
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

function MobileSlotListSkeleton() {
    return (
        <div className="px-4 pt-3 space-y-3">
            {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 animate-pulse">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-lg bg-gray-200 shrink-0" />
                        <div className="flex-1 space-y-1.5">
                            <div className="h-4 bg-gray-200 rounded w-32" />
                            <div className="h-3 bg-gray-100 rounded w-24" />
                        </div>
                    </div>
                    <div className="mt-3 border-t border-gray-100 pt-2.5">
                        <div className="h-3 bg-gray-100 rounded w-20 mb-2" />
                        <div className="flex flex-wrap gap-1.5">
                            {[1, 2, 3, 4].map((j) => (
                                <div key={j} className="h-7 bg-gray-200 rounded-full w-16" />
                            ))}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
