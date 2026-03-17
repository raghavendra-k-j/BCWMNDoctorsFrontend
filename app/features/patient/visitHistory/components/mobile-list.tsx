import { useState } from "react";
import { Eye, Printer, ChevronLeft, ChevronRight } from "lucide-react";
import { Observer, observer } from "mobx-react-lite";
import { PatientConsultationStore } from "../store";
import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { formatDate } from "@/core/utils/date-fmt";
import { Button } from "@/ui/components/button";
import { DataTableEmpty } from "@/features/shared/components/datatable/components";
import { useSessionStore } from "@/features/session/context";
import { Checkbox } from "@/ui/components/checkbox";
import { cn } from "@/ui/utils/cn";

export const ConsultationMobileList = observer(function ConsultationMobileList({
    store,
    t,
    onViewDetail
}: {
    store: PatientConsultationStore;
    t: any;
    onViewDetail: (id: number) => void;
}) {
    const sessionStore = useSessionStore();

    const handlePrint = (id: number) => {
        store.printConsultation(id, sessionStore.patientUser.fullName);
    };

    const allSelected = store.consultations.length > 0 && store.consultations.every((c) => store.selectedItems.has(c.visitId));

    if (store.loadState.isLoading) {
        return (
            <div className="px-4 pt-3 space-y-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white rounded-xl border border-slate-100 shadow-sm px-4 py-3 animate-pulse">
                        <div className="flex justify-between items-center mb-3">
                            <div className="h-4 bg-gray-200 rounded w-24" />
                            <div className="h-5 bg-gray-100 rounded-full w-16" />
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            <div className="h-8 bg-gray-100 rounded" />
                            <div className="h-8 bg-gray-100 rounded" />
                        </div>
                        <div className="h-8 bg-gray-100 rounded" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="flex flex-col">
            {/* Select All bar */}
            <div className="px-4 py-2.5 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                    <Checkbox
                        checked={allSelected}
                        onCheckedChange={(checked) => {
                            if (checked) store.selectAllItems();
                            else store.clearSelection();
                        }}
                        id="select-all-mobile"
                    />
                    <label htmlFor="select-all-mobile" className="text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer">
                        {allSelected ? "Remove Selection" : "Select All"}
                    </label>
                </div>
                <span className="text-xs text-slate-400">
                    {store.totalItems} {store.totalItems === 1 ? "record" : "records"}
                </span>
            </div>

            {/* Cards */}
            <div className="px-4 pt-3 pb-3 space-y-3">
                {store.consultations.length === 0 ? (
                    <DataTableEmpty description={t("no.records")} />
                ) : (
                    store.consultations.map((record) => (
                        <ConsultationMobileCard
                            key={record.visitId}
                            record={record}
                            t={t}
                            onViewDetail={onViewDetail}
                            onPrint={handlePrint}
                            isSelected={store.selectedItems.has(record.visitId)}
                            onToggle={() => store.toggleItemSelection(record.visitId)}
                        />
                    ))
                )}
            </div>

            {/* Pagination */}
            <MobilePagination store={store} />
        </div>
    );
});

const COMPLAINTS_LIMIT = 20;

function ConsultationMobileCard({
    record,
    t,
    onViewDetail,
    onPrint,
    isSelected,
    onToggle
}: {
    record: ConsultationRecord;
    t: any;
    onViewDetail: (id: number) => void;
    onPrint: (id: number) => void;
    isSelected: boolean;
    onToggle: () => void;
}) {
    const [complaintsExpanded, setComplaintsExpanded] = useState(false);
    return (
        <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
            <div className="px-4 pt-3.5 pb-3">
                {/* Header row: checkbox + date + badge */}
                <div className="flex items-start justify-between mb-2.5">
                    <div className="flex items-center gap-2.5 flex-1">
                        <Checkbox checked={isSelected} onCheckedChange={onToggle} />
                        <span className="font-bold text-base text-default">
                            {formatDate(new Date(record.visitDate))}
                        </span>
                        <span className="ml-auto text-[10px] text-slate-400 font-medium">Visit #{record.visitId}</span>
                    </div>
                </div>

                {/* Type | Category on left, Seen By on right */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                        <span className="text-xs font-medium text-default shrink-0">{record.visitType || "—"}</span>
                        {record.visitCategory && (
                            <>
                                <span className="text-gray-300 text-xs shrink-0">|</span>
                                <CategoryBadge category={record.visitCategory} />
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t("seen.by")}:</span>
                        <span className="text-xs font-medium text-primary">
                            {record.doctorName ? `Dr. ${record.doctorName}` : "—"}
                        </span>
                    </div>
                </div>

                {/* Chief complaints */}
                {record.complaints && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-100">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 mb-0.5">
                            {t("chief.complaints")}
                        </p>
                        <p className="text-xs text-default break-all">
                            {complaintsExpanded || record.complaints.length <= COMPLAINTS_LIMIT
                                ? record.complaints
                                : `${record.complaints.slice(0, COMPLAINTS_LIMIT)}`}
                            {record.complaints.length > COMPLAINTS_LIMIT && (
                                <button
                                    type="button"
                                    onClick={() => setComplaintsExpanded(!complaintsExpanded)}
                                    className="text-[10px] font-semibold text-primary ml-0.5"
                                >
                                    {complaintsExpanded ? " show less" : "...more"}
                                </button>
                            )}
                        </p>
                    </div>
                )}

                {/* Follow-up date */}
                {record.followUpDate && (
                    <div className="mt-1.5">
                        <InlineRow
                            label="Follow-up"
                            value={formatDate(new Date(record.followUpDate))}
                        />
                    </div>
                )}
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 border-t border-slate-100">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onPrint(record.visitId)}
                    className="rounded-none rounded-bl-xl h-10 text-xs font-medium text-primary border border-slate-200 hover:bg-slate-100"
                >
                    <Printer className="w-3.5 h-3.5 mr-1.5 text-primary" />
                    Print
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-none rounded-br-xl h-10 text-xs font-semibold bg-primary text-white hover:bg-primary/90 hover:text-white"
                    onClick={() => onViewDetail(record.visitId)}
                >
                    <Eye className="w-3.5 h-3.5 mr-1.5 text-white" />
                    View Details
                </Button>
            </div>
        </div>
    );
}

function CategoryBadge({ category }: { category: string }) {
    const lower = category.toLowerCase();
    const colorClass =
        lower.includes("first") ? "bg-blue-50 text-blue-700" :
        lower.includes("follow") ? "bg-purple-50 text-purple-700" :
        lower.includes("normal") || lower.includes("routine") ? "bg-green-50 text-green-700" :
        lower.includes("urgent") || lower.includes("emergency") ? "bg-red-50 text-red-700" :
        "bg-slate-100 text-slate-600";

    return (
        <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0", colorClass)}>
            {category}
        </span>
    );
}

function InlineRow({ label, value, highlight }: { label: string; value?: string | null; highlight?: boolean }) {
    return (
        <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 shrink-0">{label}:</span>
            <span className={cn("text-xs font-medium truncate", highlight ? "text-primary" : "text-default")}>
                {value || "—"}
            </span>
        </div>
    );
}

function MobilePagination({ store }: { store: PatientConsultationStore }) {
    return (
        <Observer>
            {() => {
                if (!store.loadState.isLoaded || store.totalItems === 0) return null;

                const currentPage = store.currentPage;
                const pageSize = store.pageSize;
                const total = store.totalItems;
                const totalPages = Math.max(1, Math.ceil(total / pageSize));
                const startItem = (currentPage - 1) * pageSize + 1;
                const endItem = Math.min(currentPage * pageSize, total);
                const hasPrev = currentPage > 1;
                const hasNext = currentPage < totalPages;

                return (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                        <span className="text-xs text-secondary">
                            {startItem}–{endItem} of {total}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={!hasPrev}
                                onClick={() => store.changePage(currentPage - 1)}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 active:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                            >
                                <ChevronLeft className="size-3.5" />
                                Prev
                            </button>
                            <button
                                type="button"
                                disabled={!hasNext}
                                onClick={() => store.changePage(currentPage + 1)}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 active:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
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
