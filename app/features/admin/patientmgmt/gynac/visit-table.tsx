import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { formatLocalDateTimeIso } from "@/core/utils/date-fmt";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import {
    AscDescSort,
    AscDescSortValue,
    DataTable,
    DataTableFooter,
    type ColumnDef,
} from "@/features/shared/components/datatable";
import {
    DataTableEmpty,
    DataTableError,
} from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Checkbox } from "@/ui/components/checkbox";
import { Edit, Printer, Eye, AlertTriangle, Repeat } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import { MobileViewForGynae } from "@/features/patient/gynaecology-records/table-mobile-view";
import { ViewPatientDetails } from "@/features/patient/gynaecology-records/view-patient";
import { useSessionStore } from "@/features/session/context";
import { canCreateGynaeVisit, canEditGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import type { DataState } from "@/ui/utils/data-state";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

import { TableModalProvider, TruncatedCell } from "@/features/shared/components/datatable/tablemodal";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { Lock } from "lucide-react";

type VisitSortField = "visit_number" | "visit_date" | "seen_by" | "follow_up_date";

function isVisitEditable(visitDate: string, visitTime?: string): boolean {
    if (!visitDate) return false;

    // When visitTime is available, use precise date+time comparison.
    // When visitTime is NOT available (list API doesn't return it),
    // fall back to end-of-day (23:59:59) so visits from yesterday are
    // treated as potentially editable. The backend enforces the real
    // 24-hour restriction on save.
    const visitDateTimeStr = visitTime
        ? `${visitDate}T${visitTime}`
        : `${visitDate}T23:59:59`;
    const visitDateTime = dayjs(visitDateTimeStr);
    if (!visitDateTime.isValid()) return false;

    const nowLocal = dayjs(formatLocalDateTimeIso(new Date()));
    const hoursDiff = nowLocal.diff(visitDateTime, 'hour', true);
    return hoursDiff < 24;
}

function toAscDescValue(dir: SortDirection | null): AscDescSortValue {
    if (dir === "ASC") return AscDescSortValue.ASC;
    if (dir === "DESC") return AscDescSortValue.DESC;
    return AscDescSortValue.NONE;
}

function fromAscDescValue(value: AscDescSortValue): SortDirection | null {
    if (value === AscDescSortValue.ASC) return "ASC";
    if (value === AscDescSortValue.DESC) return "DESC";
    return null;
}

export type VisitTableItem = {
    id: number;
    visit_type: string;
    visit_date: string;
    weight: number;
    bp: string;
    seen_by: string;
    complaints: string;
    follow_up_date?: string;
    visit_time?: string;
    risks?: string;
    labs?: string[];
    scans?: string[];
    consultation_mode?: string;
    visit_category?: string;
};

export interface IVisitTableStore {
    paginatedAppointments: VisitTableItem[];
    selectedItems: Set<number>;
    appointmentsState: DataState<VisitTableItem[]>;
    currentPage: number;
    pageSize: number;
    totalItems: number;
    selectAllItems: () => void;
    clearSelection: () => void;
    toggleItemSelection: (id: number) => void;
    printSingleVisit: (id: number) => void;
    loadAppointments: () => void;
    changePage: (page: number) => void;
    changePageSize: (size: number) => void;
    viewVisit: (id: number) => void;
    closeView: () => void;
    viewData: any;
    showViewPage: boolean;
}

interface VisitTableProps {
    store: IVisitTableStore;
    mode: "admin" | "patient";
    onEdit?: (id: number) => void;
    onFollowUp?: (id: number) => void;
    onTriage?: (id: number) => void;
}

export function VisitTable({ store, mode, onEdit, onFollowUp, onTriage }: VisitTableProps) {
    const { t } = useTranslation(gynecologyNamespace);
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.currentUser.isPatient ? null : sessionStore.adminUser.sessionRole;
    const canEdit = sessionRole ? canEditGynaeVisit(sessionRole) : false;
    const canPrint = sessionRole ? canPrintGynaeVisit(sessionRole) : false;
    const canCreate = sessionRole ? canCreateGynaeVisit(sessionRole) : false;

    // Client-side sort state — single-sort model. Sorts the currently-loaded
    // page of visits in-memory (server continues to return reverse-chronological).
    const [sortField, setSortField] = useState<VisitSortField | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);

    const handleSortChange = (field: VisitSortField, dir: SortDirection | null) => {
        if (dir === null) {
            setSortField(null);
            setSortDirection(null);
        } else {
            setSortField(field);
            setSortDirection(dir);
        }
    };

    const getSortDir = (field: VisitSortField): SortDirection | null =>
        sortField === field ? sortDirection : null;

    // Check if there are any actions to display in the Action column
    const hasAnyActions = mode === "patient" ||
        (mode === "admin" && (canEdit || canPrint || (onFollowUp && canCreate) || (onTriage && canCreate)));

    const columns = useMemo<ColumnDef<VisitTableItem>[]>(
        () => {
            const cols: ColumnDef<VisitTableItem>[] = [
                {
                    id: "select",
                    headerRenderFn: () => (
                        <Observer>
                            {() => (
                                <Checkbox
                                    checked={
                                        store.paginatedAppointments.length > 0 &&
                                        store.paginatedAppointments.every((item) =>
                                            store.selectedItems.has(item.id)
                                        )
                                    }
                                    onCheckedChange={(checked) => {
                                        if (checked) store.selectAllItems();
                                        else store.clearSelection();
                                    }}
                                />
                            )}
                        </Observer>
                    ),
                    cellRenderFn: (anc) => (
                        <Observer>
                            {() => (
                                <Checkbox
                                    checked={store.selectedItems.has(anc.id)}
                                    onCheckedChange={() => store.toggleItemSelection(anc.id)}
                                />
                            )}
                        </Observer>
                    ),
                },
                {
                    id: "visit_number",
                    width: { kind: "fixed", value: 60 },
                    headerRenderFn: () => t("table.number"),
                    headerTrailing: () => (
                        <AscDescSort
                            key={getSortDir("visit_number") ?? "NONE"}
                            value={toAscDescValue(getSortDir("visit_number"))}
                            onChange={(v) => handleSortChange("visit_number", fromAscDescValue(v))}
                        />
                    ),
                    cellRenderFn: (a) => a.id,
                },
                {
                    id: "visit_date",
                    width: { kind: "flex", min: 120 },
                    headerRenderFn: () => t("table.visit.date"),
                    headerTrailing: () => (
                        <AscDescSort
                            key={getSortDir("visit_date") ?? "NONE"}
                            value={toAscDescValue(getSortDir("visit_date"))}
                            onChange={(v) => handleSortChange("visit_date", fromAscDescValue(v))}
                        />
                    ),
                    cellRenderFn: (a) => dayjs(a.visit_date).format(facilityConfig.dateFormat),
                },
                {
                    id: "visit_details",
                    headerRenderFn: () => t("table.details"),
                    width: { kind: "flex", min: 150 },
                    cellRenderFn: (a) => {
                        const text = a.visit_category || a.consultation_mode
                            ? `${a.visit_category ?? "-"} | ${a.consultation_mode ?? "-"}`
                            : "-";
                        return <TruncatedCell text={text} maxLength={20} title={t("table.details")} />;
                    },
                },
                {
                    id: "complaints",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => t("table.complaints"),
                    cellRenderFn: (a) => <TruncatedCell text={a.complaints} maxLength={30} title={t("table.complaints")} />,
                },
                {
                    id: "Labs",
                    headerRenderFn: () => t("table.labs"),
                    cellRenderFn: (a) => {
                        const text = (a.labs ?? []).filter(Boolean).join(", ");
                        return <TruncatedCell text={text} title={t("table.labs")} />;
                    },
                },
                {
                    id: "Scans",
                    headerRenderFn: () => t("table.scans"),
                    cellRenderFn: (a) => {
                        const text = (a.scans ?? []).filter(Boolean).join(", ");
                        return <TruncatedCell text={text} title={t("table.scans")} />;
                    },
                },
                {
                    id: "follow_up_date",
                    width: { kind: "flex", min: 120 },
                    headerRenderFn: () => t("table.next.visit"),
                    headerTrailing: () => (
                        <AscDescSort
                            key={getSortDir("follow_up_date") ?? "NONE"}
                            value={toAscDescValue(getSortDir("follow_up_date"))}
                            onChange={(v) => handleSortChange("follow_up_date", fromAscDescValue(v))}
                        />
                    ),
                    cellRenderFn: (a) =>
                        a.follow_up_date ? dayjs(a.follow_up_date).format(facilityConfig.dateFormat) : "-",
                },
                {
                    id: "seen_by",
                    width: { kind: "fixed", value: 120 },
                    headerRenderFn: () => t("table.seen.by"),
                    headerTrailing: () => (
                        <AscDescSort
                            key={getSortDir("seen_by") ?? "NONE"}
                            value={toAscDescValue(getSortDir("seen_by"))}
                            onChange={(v) => handleSortChange("seen_by", fromAscDescValue(v))}
                        />
                    ),
                    cellRenderFn: (a) => (
                        <span className="block whitespace-nowrap overflow-hidden text-ellipsis" title={a.seen_by}>
                            {a.seen_by}
                        </span>
                    ),
                },
            ];

            // Conditionally add Action column only if there are actions to display
            if (hasAnyActions) {
                cols.push({
                    id: "Action",
                    sticky: "right",
                    width: { kind: "flex", min: 0 },
                    headerRenderFn: () => "",
                    cellRenderFn: (anc) => (
                        <Observer>
                            {() => {
                                const editable = isVisitEditable(anc.visit_date, anc.visit_time);
                                return (
                                    <ActionCell
                                         actions={[
                                             ...(mode === "admin" && onEdit && canEdit ? [{
                                                 id: "edit-view",
                                                 icon: editable ? Edit : Eye,
                                                 onClick: () => onEdit(anc.id),
                                                 disabled: store.selectedItems.size > 0,
                                                 children: (
                                                     <div className="flex items-center justify-between w-full gap-2">
                                                         <span>{editable ? t("actions.edit") : t("actions.view")}</span>
                                                         {!editable && (
                                                             <TooltipView
                                                                 trigger={<Lock className="size-3 text-slate-400" />}
                                                                 content="Edit restricted after 24 hours"
                                                             />
                                                         )}
                                                     </div>
                                                 )
                                             }] : []),
                                             ...(mode === "patient" ? [{
                                                 label: t("actions.view"),
                                                 icon: Eye,
                                                 onClick: () => store.viewVisit(anc.id),
                                                 disabled: store.selectedItems.size > 0,
                                             }] : []),
                                        ...((mode === "patient" || (mode === "admin" && canPrint)) ? [{
                                            label: t("actions.print"),
                                            icon: Printer,
                                            onClick: () => store.printSingleVisit(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...(mode === "admin" && onFollowUp && canCreate ? [{
                                            label: t("actions.follow_up"),
                                            icon: Repeat,
                                            onClick: () => onFollowUp(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...(mode === "admin" && onTriage && canCreate ? [{
                                            label: t("actions.triage"),
                                            icon: AlertTriangle,
                                            onClick: () => onTriage(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                    ]}
                                />
                                );
                            }}
                        </Observer>
                    ),
                });
            }

            return cols;
        },
        [store, mode, onEdit, onFollowUp, onTriage, hasAnyActions, canCreate, canEdit, canPrint, t, sortField, sortDirection]
    );

    return (
        <Observer>
            {() => {
                if (store.showViewPage && store.viewData && mode === "patient") {
                    return (
                        <ViewPatientDetails
                            data={store.viewData}
                            onBack={() => store.closeView()}
                            mode={mode}
                        />
                    );
                }

                return (
                    <div className="flex flex-col min-h-0 flex-1">
                        {/* Desktop View */}
                        <div className="hidden sm:flex flex-col min-h-0 flex-1">
                            <TableModalProvider>
                                <DataTable
                                    columns={columns}
                                    isInit={() => store.appointmentsState.isInit}
                                    isLoading={() => store.appointmentsState.isLoading}
                                    isError={() => store.appointmentsState.isError}
                                    isLoaded={() => store.appointmentsState.isLoaded}
                                    getError={() => store.appointmentsState.error as any}
                                    getData={() => {
                                        const items = store.paginatedAppointments;
                                        if (!sortField || !sortDirection) return items;
                                        const mult = sortDirection === "ASC" ? 1 : -1;
                                        const toTime = (v?: string) => (v ? new Date(v).getTime() : 0);
                                        return [...items].sort((a, b) => {
                                            switch (sortField) {
                                                case "visit_number":
                                                    return mult * ((a.id ?? 0) - (b.id ?? 0));
                                                case "visit_date":
                                                    return mult * (toTime(a.visit_date) - toTime(b.visit_date));
                                                case "follow_up_date":
                                                    return mult * (toTime(a.follow_up_date) - toTime(b.follow_up_date));
                                                case "seen_by":
                                                    return mult * (a.seen_by ?? "").localeCompare(b.seen_by ?? "");
                                                default:
                                                    return 0;
                                            }
                                        });
                                    }}
                                    errorRenderFn={(error) => {
                                        const appError = toAppError(error);
                                        return (
                                            <DataTableError
                                                message={appError.message}
                                                description={appError.description}
                                                appError={appError}
                                                retryOptions={{ onRetry: () => store.loadAppointments() }}
                                            />
                                        );
                                    }}
                                    emptyRenderFn={() => (
                                        <DataTableEmpty description={t("table.no.records")} />
                                    )}
                                />
                            </TableModalProvider>
                            <Observer>
                                {() =>
                                    store.appointmentsState.isLoaded ? (
                                        <DataTableFooter
                                            currentPage={store.currentPage - 1}
                                            pageSize={store.pageSize}
                                            totalItems={store.totalItems}
                                            onPageChange={(page) => store.changePage(page + 1)}
                                            onPageSizeChange={(size) => store.changePageSize(size)}
                                        />
                                    ) : null
                                }
                            </Observer>
                        </div>

                        {/* Mobile View */}
                        <div className="block sm:hidden">
                            <MobileViewForGynae store={store} mode={mode} onEdit={onEdit} onFollowUp={onFollowUp} onTriage={onTriage} />
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}