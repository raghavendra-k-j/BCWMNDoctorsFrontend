
import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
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
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Edit, Printer, Eye, CalendarPlus, AlertTriangle, Repeat, CheckCircle2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useState } from "react";

import { MobileViewForGynae } from "@/features/patient/gynaecology-records/table-mobile-view";
import { ViewPatientDetails } from "@/features/patient/gynaecology-records/view-patient";
import { useSessionStore } from "@/features/session/context";
import { canCreateGynaeVisit, canEditGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import type { DataState } from "@/ui/utils/data-state";
import dayjs from "dayjs";

// Define the shape of a VisitItem (duplicated from store for now to avoid circular deps if store imports this, 
// strictly it should be in a shared types file)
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

// Interface for the store that this table expects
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
    printSelectedVisits: () => Promise<void>;
}

interface VisitTableProps {
    store: IVisitTableStore;
    mode: "admin" | "patient";
    onEdit?: (id: number) => void;
    onFollowUp?: (id: number) => void;
    onTriage?: (id: number) => void;
}

export function VisitTable({ store, mode, onEdit, onFollowUp, onTriage }: VisitTableProps) {
    const [modalData, setModalData] = useState<{ title: string; content: string } | null>(null);
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser?.sessionRole;
    const canEdit = sessionRole ? canEditGynaeVisit(sessionRole) : false;
    const canCreate = sessionRole ? canCreateGynaeVisit(sessionRole) : false;
    const canPrint = sessionRole ? canPrintGynaeVisit(sessionRole) : false;

    // Helper function to truncate text to 30 characters
    const truncateText = (text: string, maxLength: number = 20) => {
        if (!text) return "";
        const trimmed = text.trim();
        if (trimmed.length <= maxLength) return trimmed;
        return { text: trimmed.substring(0, maxLength), isTruncated: true };
    };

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
                                    onCheckedChange={() =>
                                        store.toggleItemSelection(anc.id)
                                    }
                                />
                            )}
                        </Observer>
                    ),
                },
                {
                    id: "visit_number",
                    headerRenderFn: () => "#",
                    cellRenderFn: (a) => a.id,
                },
                {
                    id: "visit_date",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => "V Date",
                    cellRenderFn: (a) => dayjs(a.visit_date).format(facilityConfig.dateFormat),
                },
                // {
                //     id: "visit_type",
                //     headerRenderFn: () => "Visit Type",
                //     cellRenderFn: (a) => a.visit_type,
                // },
                {
                    id: "visit_category",
                    headerRenderFn: () => "V Category",
                    cellRenderFn: (a) => a.visit_category || "-",
                },
                {
                    id: "consultation_mode",
                    headerRenderFn: () => "V Mode",
                    cellRenderFn: (a) => a.consultation_mode || "-",
                },

                {
                    id: "Labs",
                    headerRenderFn: () => "Labs",
                    cellRenderFn: (a) => {
                        const labs = a.labs || [];
                        if (labs.length === 0) return "-";

                        // Filter out empty strings if any
                        const validLabs = labs.filter(l => l && l.trim() !== "");
                        if (validLabs.length === 0) return "-";

                        const text = validLabs.join(", ");
                        const result = truncateText(text);
                        if (typeof result === "string") return result || "-";
                        return (
                            <span>
                                {result.text}
                                <span
                                    className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                                    onClick={() => setModalData({ title: "Labs", content: text })}
                                >
                                    ...more
                                </span>
                            </span>
                        );
                    },
                },
                {
                    id: "Scans",
                    headerRenderFn: () => "Scans",
                    cellRenderFn: (a) => {
                        const scans = a.scans || [];
                        const validScans = scans.filter(s => s && s.trim() !== "");
                        if (validScans.length === 0) return "-";

                        const text = validScans.join(", ");
                        const result = truncateText(text);
                        if (typeof result === "string") return result || "-";
                        return (
                            <span>
                                {result.text}
                                <span
                                    className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                                    onClick={() => setModalData({ title: "Scans", content: text })}
                                >
                                    ...more
                                </span>
                            </span>
                        );
                    },
                },
                {
                    id: "follow_up_date",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => "FU Date",
                    cellRenderFn: (a) => a.follow_up_date ? dayjs(a.follow_up_date).format(facilityConfig.dateFormat) : "-",
                },
                {
                    id: "seen_by",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => "Seenby",
                    cellRenderFn: (a) => a.seen_by,
                },
                {
                    id: "complaints",
                    width: { kind: "flex", min: 200 },
                    headerRenderFn: () => "complaints",
                    cellRenderFn: (a) => a.complaints,
                },
            ];

            cols.push({
                id: "Action",
                sticky: 'right',
                width: { kind: "flex", min: 120 },
                headerRenderFn: () => "Action",
                cellRenderFn: (anc) => (
                    <Observer>
                        {() => (
                            <ActionCell
                                actions={[
                                    // Only show Edit if mode is admin and onEdit is provided AND user has permission
                                    ...(mode === "admin" && onEdit && canEdit ? [{
                                        label: "Edit",
                                        icon: Edit,
                                        onClick: () => onEdit(anc.id),
                                        disabled: store.selectedItems.size > 0,
                                    }] : []),
                                    // Only show View if mode is patient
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
                                    // Only show Follow-up if mode is admin and onFollowUp is provided
                                    ...(mode === "admin" && onFollowUp ? [{
                                        label: "Follow-up",
                                        icon: Repeat,
                                        onClick: () => onFollowUp(anc.id),
                                        disabled: store.selectedItems.size > 0,
                                    }] : []),
                                    ...(mode === "admin" && onTriage ? [{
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

            return cols;
        },
        [store, mode, onEdit, onFollowUp, onTriage]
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
                            <DataTable
                                columns={columns}
                                isInit={() => store.appointmentsState.isInit}
                                isLoading={() => store.appointmentsState.isLoading}
                                isError={() => store.appointmentsState.isError}
                                isLoaded={() => store.appointmentsState.isLoaded}
                                getError={() => store.appointmentsState.error as any}
                                getData={() => store.paginatedAppointments}
                                errorRenderFn={(error) => {
                                    const appError = AppError.fromAny(error);
                                    return (
                                        <DataTableError
                                            message={appError.message}
                                            description={appError.description}
                                            retryOptions={{ onRetry: () => store.loadAppointments() }}
                                        />
                                    );
                                }}
                                emptyRenderFn={() => (
                                    <DataTableEmpty description="No gynecology records found" />
                                )}
                            />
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
                        <div className="block sm:hidden flex-1 overflow-hidden">
                            <MobileViewForGynae store={store} mode={mode} onEdit={onEdit} onFollowUp={onFollowUp} onTriage={onTriage} />
                        </div>

                        {/* Preview Modal */}
                        {modalData && (
                            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
                                    <h2 className="text-lg font-bold mb-3">{modalData.title}</h2>
                                    <p className="text-gray-700 mb-6 whitespace-pre-wrap">{modalData.content}</p>
                                    <div className="flex justify-end">
                                        <Button
                                            onClick={() => setModalData(null)}
                                            variant="outline"
                                        >
                                            Close
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
