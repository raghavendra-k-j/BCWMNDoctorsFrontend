import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { type IVisitTableStore, type VisitTableItem } from "@/features/admin/patientmgmt/gynac/visit-table";
import { useSessionStore } from "@/features/session/context";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { canEditGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/ui/components/dropdown-menu";
import { cn } from "@/ui/utils/cn";
import dayjs from "dayjs";
import { CalendarPlus, ChevronLeft, ChevronRight, Edit, Eye, MoreVertical, Printer } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { commonNamespace } from "@/i18n/namespaces";

interface MobileViewForGynaeProps {
    store: IVisitTableStore;
    mode: "admin" | "patient";
    onEdit?: (id: number) => void;
    onFollowUp?: (id: number) => void;
    onTriage?: (id: number) => void;
}

export function MobileViewForGynae({ store, mode, onEdit, onFollowUp, onTriage }: MobileViewForGynaeProps) {
    const { t } = useTranslation(gynecologyNamespace);
    const sessionStore = useSessionStore();
    const canPrint = sessionStore.currentUser.isPatient || (sessionStore.currentUser.isStaff && canPrintGynaeVisit(sessionStore.adminUser.sessionRole));

    return (
        <Observer>
            {() => {
                const { appointmentsState } = store;

                if (appointmentsState.isLoading) {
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

                if (appointmentsState.isError) {
                    const appError = toAppError(appointmentsState.error);
                    return (
                        <div className="p-4">
                            <DataTableError
                                message={appError.message}
                                description={appError.description}
                                appError={appError}
                                retryOptions={{
                                    onRetry: () => store.loadAppointments(),
                                }}
                            />
                        </div>
                    );
                }

                if (appointmentsState.isLoaded) {
                    const records = store.paginatedAppointments;
                    if (records.length === 0) {
                        return (
                            <div className="flex items-center justify-center h-full">
                                <DataTableEmpty description={t("table.no.records")} />
                            </div>
                        );
                    }

                    const allSelected = records.length > 0 && records.every((item) => store.selectedItems.has(item.id));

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
                                        {allSelected ? t("table.selection.remove_selection") : t("table.selection.select_all")}
                                    </label>
                                </div>
                                <div className="flex items-center gap-2">
                                    {store.selectedItems.size > 0 && canPrint && (
                                        <button
                                            onClick={() => (store as any).printSelectedVisits()}
                                            className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                        >
                                            {t("actions.print")} ({store.selectedItems.size})
                                        </button>
                                    )}
                                    <span className="text-xs text-slate-400">
                                        {store.totalItems} {store.totalItems === 1 ? t("table.records.singular") : t("table.records.plural")}
                                    </span>
                                </div>
                            </div>

                            {/* Cards */}
                            <div className="px-4 pt-3 pb-3 space-y-3">
                                {records.map((record) => (
                                    <ViewCard key={record.id} record={record} store={store} mode={mode} onEdit={onEdit} onFollowUp={onFollowUp} onTriage={onTriage} />
                                ))}
                            </div>

                            {/* Pagination */}
                            <GynaMobilePagination store={store} />
                        </div>
                    );
                }
                return null;
            }}
        </Observer>
    );
}

const COMPLAINTS_LIMIT = 20;

function ViewCard({ record, store, mode, onEdit, onFollowUp, onTriage }: {
    record: VisitTableItem,
    store: IVisitTableStore,
    mode: string,
    onEdit?: (id: number) => void,
    onFollowUp?: (id: number) => void,
    onTriage?: (id: number) => void
}) {
    const { t } = useTranslation(gynecologyNamespace);
    const sessionStore = useSessionStore();
    const canEdit = sessionStore.currentUser.isStaff && canEditGynaeVisit(sessionStore.adminUser.sessionRole);
    const canPrint = sessionStore.currentUser.isPatient || (sessionStore.currentUser.isStaff && canPrintGynaeVisit(sessionStore.adminUser.sessionRole));

    const [complaintsExpanded, setComplaintsExpanded] = useState(false);
    const hasAdminActions = mode === "admin" && (onEdit || onFollowUp || onTriage) && canEdit;
    const followUpDate = record.follow_up_date
        ? dayjs(record.follow_up_date).format(facilityConfig.dateFormat)
        : undefined;

    return (
        <div className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
            <div className="px-4 pt-3.5 pb-3">
                {/* Header: checkbox + [date / badge+visit#] + admin menu */}
                <div className="flex items-start justify-between mb-2.5">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <Checkbox
                            checked={store.selectedItems.has(record.id)}
                            onCheckedChange={() => store.toggleItemSelection(record.id)}
                            className="mt-0.5 shrink-0"
                        />
                        <div className="flex items-center justify-between w-full min-w-0 flex-1">
                            <span className="font-bold text-base text-default">
                                {dayjs(record.visit_date).format(facilityConfig.dateFormat)}
                            </span>
                            <span className="text-tiny text-slate-400 font-medium">{t("table.visit.number")} {record.id}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        {hasAdminActions && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="p-1 text-slate-400 hover:text-slate-700 focus:outline-none">
                                        <MoreVertical className="w-4 h-4" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 bg-white z-50">
                                    {onEdit && (
                                        <DropdownMenuItem onClick={() => onEdit(record.id)} className="cursor-pointer">
                                            <Edit className="w-4 h-4 mr-2" /> {t("actions.edit")}
                                        </DropdownMenuItem>
                                    )}
                                    {onFollowUp && (
                                        <DropdownMenuItem onClick={() => onFollowUp(record.id)} className="cursor-pointer">
                                            <CalendarPlus className="w-4 h-4 mr-2" /> {t("actions.follow_up")}
                                        </DropdownMenuItem>
                                    )}
                                    {onTriage && (
                                        <DropdownMenuItem onClick={() => onTriage(record.id)} className="cursor-pointer">
                                            <CalendarPlus className="w-4 h-4 mr-2" /> {t("actions.triage")}
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                {/* Compact inline rows */}
                <div className="space-y-1.5">
                    {/* Category badge */}
                    {record.visit_category && (
                        <div className="pb-1">
                            <CategoryBadge category={record.visit_category} />
                        </div>
                    )}
                    {/* Seen By — full width */}
                    <div className="flex items-center gap-1 min-w-0">
                        <span className="text-tiny font-semibold uppercase tracking-wide text-gray-400 shrink-0">{t("table.seen.label")}</span>
                        <span className="text-xs font-medium text-primary truncate">{record.seen_by || "—"}</span>
                    </div>
                    {/* Mode + Next Visit on same line */}
                    <div className="flex items-center justify-between min-w-0">
                        <div className="flex items-center gap-1 shrink-0">
                            <span className="text-tiny font-semibold uppercase tracking-wide text-gray-400">{t("table.mode.label")}</span>
                            <span className="text-xs font-medium text-default">{record.consultation_mode || "—"}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <span className="text-tiny font-semibold uppercase tracking-wide text-gray-400">{t("table.next.label")}</span>
                            <span className="text-xs font-medium text-default">{followUpDate || "—"}</span>
                        </div>
                    </div>
                    {/* Present Complaints */}
                    {record.complaints && (
                        <div className="pt-1.5 border-t border-slate-100">
                            <p className="text-tiny font-semibold uppercase tracking-wide text-gray-400 mb-0.5">{t("table.complaints")}</p>
                            <p className="text-xs text-default break-words">
                                {complaintsExpanded || record.complaints.length <= COMPLAINTS_LIMIT
                                    ? record.complaints
                                    : `${record.complaints.slice(0, COMPLAINTS_LIMIT)}`}
                                {record.complaints.length > COMPLAINTS_LIMIT && (
                                    <button
                                        type="button"
                                        onClick={() => setComplaintsExpanded(!complaintsExpanded)}
                                        className="text-tiny font-semibold text-primary ml-0.5"
                                    >
                                        {complaintsExpanded ? " show less" : "...more"}
                                    </button>
                                )}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Action buttons */}
            <div className={cn("border-t border-slate-100", mode === "patient" ? "grid grid-cols-2" : "flex")}>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => store.printSingleVisit(record.id)}
                    disabled={!canPrint}
                    className={cn(
                        "rounded-none h-10 text-xs font-medium text-primary border border-slate-200 hover:bg-slate-100",
                        mode === "patient" ? "rounded-bl-xl border-r border-slate-200" : "rounded-b-xl flex-1"
                    )}
                >
                    <Printer className="w-3.5 h-3.5 mr-1.5 text-primary" />
                    {t("actions.print")}
                </Button>
                {mode === "patient" && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-none rounded-br-xl h-10 text-xs font-semibold bg-primary text-white hover:bg-primary/90 hover:text-white"
                        onClick={() => store.viewVisit(record.id)}
                    >
                        <Eye className="w-3.5 h-3.5 mr-1.5 text-white" />
                        {t("actions.view_more")}
                    </Button>
                )}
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
        <span className={cn("text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0", colorClass)}>
            {category}
        </span>
    );
}

function GynaMobilePagination({ store }: { store: IVisitTableStore }) {
    const { t } = useTranslation(commonNamespace);
    const currentPage = store.currentPage;
    const pageSize = store.pageSize;
    const total = store.totalItems;

    if (!total) return null;

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, total);
    const hasPrev = currentPage > 1;
    const hasNext = currentPage < totalPages;

    return (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <span className="text-xs text-secondary">
                {t("pagination_records_range_other", { start: startItem, end: endItem, total: total })}
            </span>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => store.changePage(currentPage - 1)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 active:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                    <ChevronLeft className="size-3.5" />
                    {t("pagination_btn_previous")}
                </button>
                <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => store.changePage(currentPage + 1)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 active:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                >
                    {t("pagination_btn_next")}
                    <ChevronRight className="size-3.5" />
                </button>
            </div>
        </div>
    );
}
