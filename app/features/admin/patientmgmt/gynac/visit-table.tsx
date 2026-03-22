import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import {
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
import { useMemo } from "react";
import { MobileViewForGynae } from "@/features/patient/gynaecology-records/table-mobile-view";
import { ViewPatientDetails } from "@/features/patient/gynaecology-records/view-patient";
import { useSessionStore } from "@/features/session/context";
import { canCreateGynaeVisit, canEditGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import type { DataState } from "@/ui/utils/data-state";
import dayjs from "dayjs";

import { TableModalProvider, TruncatedCell } from "@/features/shared/components/datatable/tablemodal";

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
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.currentUser.isPatient ? null : sessionStore.adminUser.sessionRole;
    const canEdit = sessionRole ? canEditGynaeVisit(sessionRole) : false;
    const canPrint = sessionRole ? canPrintGynaeVisit(sessionRole) : false;
    const canCreate = sessionRole ? canCreateGynaeVisit(sessionRole) : false;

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
                    headerRenderFn: () => "#",
                    cellRenderFn: (a) => a.id,
                },
                {
                    id: "visit_date",
                    width: { kind: "flex", min: 120 },
                    headerRenderFn: () => "V Date",
                    cellRenderFn: (a) => dayjs(a.visit_date).format(facilityConfig.dateFormat),
                },
                {
                    id: "visit_details",
                    headerRenderFn: () => "Visit Details",
                    width: { kind: "flex", min: 150 },
                    cellRenderFn: (a) => {
                        const text = a.visit_category || a.consultation_mode
                            ? `${a.visit_category ?? "-"} | ${a.consultation_mode ?? "-"}`
                            : "-";
                        return <TruncatedCell text={text} maxLength={20} title="Visit Details" />;
                    },
                },
                {
                    id: "complaints",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => "Present Complaints",
                    cellRenderFn: (a) => <TruncatedCell text={a.complaints} maxLength={30} title="Present Complaints" />,
                },
                {
                    id: "Labs",
                    headerRenderFn: () => "Labs",
                    cellRenderFn: (a) => {
                        const text = (a.labs ?? []).filter(Boolean).join(", ");
                        return <TruncatedCell text={text} title="Labs" />;
                    },
                },
                {
                    id: "Scans",
                    headerRenderFn: () => "Scans",
                    cellRenderFn: (a) => {
                        const text = (a.scans ?? []).filter(Boolean).join(", ");
                        return <TruncatedCell text={text} title="Scans" />;
                    },
                },
                {
                    id: "follow_up_date",
                    width: { kind: "flex", min: 120 },
                    headerRenderFn: () => "FU Date",
                    cellRenderFn: (a) =>
                        a.follow_up_date ? dayjs(a.follow_up_date).format(facilityConfig.dateFormat) : "-",
                },
                {
                    id: "seen_by",
                    width: { kind: "fixed", value: 120 },
                    headerRenderFn: () => "Seen By",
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
                    headerRenderFn: () => "Action",
                    cellRenderFn: (anc) => (
                        <Observer>
                            {() => (
                                <ActionCell
                                    actions={[
                                        ...(mode === "admin" && onEdit && canEdit ? [{
                                            label: "Edit",
                                            icon: Edit,
                                            onClick: () => onEdit(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...(mode === "patient" ? [{
                                            label: "View",
                                            icon: Eye,
                                            onClick: () => store.viewVisit(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...((mode === "patient" || (mode === "admin" && canPrint)) ? [{
                                            label: "Print",
                                            icon: Printer,
                                            onClick: () => store.printSingleVisit(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...(mode === "admin" && onFollowUp && canCreate ? [{
                                            label: "Follow-up",
                                            icon: Repeat,
                                            onClick: () => onFollowUp(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                        ...(mode === "admin" && onTriage && canCreate ? [{
                                            label: "Triage",
                                            icon: AlertTriangle,
                                            onClick: () => onTriage(anc.id),
                                            disabled: store.selectedItems.size > 0,
                                        }] : []),
                                    ]}
                                />
                            )}
                        </Observer>
                    ),
                });
            }

            return cols;
        },
        [store, mode, onEdit, onFollowUp, onTriage, hasAnyActions, canCreate, canEdit, canPrint]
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
                                    getData={() => store.paginatedAppointments}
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
                                        <DataTableEmpty description="No gynecology records found" />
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