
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
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { DataState } from "@/ui/utils/data-state";
import dayjs from "dayjs";
import { Edit, Eye, Printer } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useState } from "react";

import { MobileViewForGynae } from "@/features/patient/gynaecology-records/table-mobile-view";
import { ViewPatientDetails } from "@/features/patient/gynaecology-records/view-patient";
import { useSessionStore } from "@/features/session/context";
import { canCreateGynaeVisit, canEditGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";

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
}

export function VisitTable({ store, mode, onEdit }: VisitTableProps) {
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
                    id: "visit_date",
                    headerRenderFn: () => "Visit Date",
                    cellRenderFn: (a) => dayjs(a.visit_date).format(facilityConfig.dateFormat),
                },
                {
                    id: "weight",
                    headerRenderFn: () => "Weight (KG)",
                    cellRenderFn: (a) => a.weight.toFixed(1),
                },
                {
                    id: "bp",
                    headerRenderFn: () => "BP (MMHG)",
                    cellRenderFn: (a) => a.bp,
                },

                {
                    id: "complaints",
                    headerRenderFn: () => "Present Complaints",
                    cellRenderFn: (a) => {
                        const result = truncateText(a.complaints);
                        if (typeof result === "string") return result || "-";
                        return (
                            <span>
                                {result.text}
                                <span
                                    className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                                    onClick={() => setModalData({ title: "Complaints", content: a.complaints })}
                                >
                                    ...more
                                </span>
                            </span>
                        );
                    },
                },
                {
                    id: "seen_by",
                    headerRenderFn: () => "Seen By",
                    cellRenderFn: (a) => a.seen_by,
                },
                {
                    id: "follow_up_date",
                    headerRenderFn: () => "Follow-up Date",
                    cellRenderFn: (a) => a.follow_up_date ? dayjs(a.follow_up_date).format(facilityConfig.dateFormat) : "-",
                },
            ];

            cols.push({
                id: "Action",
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

                                    ...(mode === "admin" && canPrint ? [{
                                        label: "Print",
                                        icon: Printer,
                                        onClick: () => store.printSingleVisit(anc.id),
                                        disabled: store.selectedItems.size > 0,
                                    }] : []),
                                    
                                    // For patient mode print (if needed, or assume patient can print own)
                                    ...(mode === "patient" ? [{
                                         label: "Print",
                                         icon: Printer,
                                         onClick: () => store.printSingleVisit(anc.id),
                                         disabled: store.selectedItems.size > 0,
                                    }] : []),

                                    // Follow-up
                                    ...(mode === "admin" && onEdit && canCreate ? [{
                                        label: "Follow-up",
                                        icon: Edit,
                                        onClick: () => onEdit(anc.id),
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
        [store, mode, onEdit]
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
                                    <DataTableEmpty description="No appointments found" />
                                )}
                            />
                            <Observer>
                                {() =>
                                    store.appointmentsState.isLoaded ? (
                                        <DataTableFooter
                                            currentPage={store.currentPage}
                                            pageSize={store.pageSize}
                                            totalItems={store.totalItems}
                                            onPageChange={(page) => store.changePage(page)}
                                            onPageSizeChange={(size) => store.changePageSize(size)}
                                        />
                                    ) : null
                                }
                            </Observer>
                        </div>

                        {/* Mobile View */}
                        <div className="block sm:hidden flex-1 overflow-hidden">
                            <MobileViewForGynae store={store} mode={mode} onEdit={onEdit} />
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
