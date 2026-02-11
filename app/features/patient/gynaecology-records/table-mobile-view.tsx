import { Observer } from "mobx-react-lite";
import { AppError } from "@/core/error/app-error";
import { facilityConfig } from "@/core/config/facility-config";
import dayjs from "dayjs";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { Eye, Calendar, Printer, MoreVertical, Edit, CalendarPlus } from "lucide-react";
import { Checkbox } from "@/ui/components/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/ui/components/dropdown-menu";
import { type IVisitTableStore, type VisitTableItem } from "@/features/admin/patientmgmt/gynac/visit-table";

interface MobileViewForGynaeProps {
    store: IVisitTableStore;
    mode: "admin" | "patient";
    onEdit?: (id: number) => void;
    onFollowUp?: (id: number) => void;
    onTriage?: (id: number) => void;
}

export function MobileViewForGynae({ store, mode, onEdit, onFollowUp, onTriage }: MobileViewForGynaeProps) {
    return (
        <Observer>
            {() => {
                const { appointmentsState } = store;

                if (appointmentsState.isLoading) {
                    return (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-gray-500">Loading...</div>
                        </div>
                    );
                }

                if (appointmentsState.isError) {
                    const appError = AppError.fromAny(appointmentsState.error);
                    return (
                        <div className="p-4">
                            <DataTableError
                                message={appError.message}
                                description={appError.description}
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
                                <DataTableEmpty description="No appointments found" />
                            </div>
                        );
                    }

                    const allSelected = records.length > 0 && records.every((item) => store.selectedItems.has(item.id));

                    return (
                        <div className="flex flex-col h-full min-h-0">
                            <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        checked={allSelected}
                                        onCheckedChange={(checked) => {
                                            if (checked) store.selectAllItems();
                                            else store.clearSelection();
                                        }}
                                        id="select-all-mobile"
                                    />
                                    <label htmlFor="select-all-mobile" className="text-sm font-semibold text-slate-700">
                                        Select All
                                    </label>
                                </div>
                                {store.selectedItems.size > 0 && (
                                    <button
                                        onClick={() => store.printSelectedVisits()}
                                        className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        Print ({store.selectedItems.size})
                                    </button>
                                )}
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-3">
                                {records.map((record) => (
                                    <ViewCard key={record.id} record={record} store={store} mode={mode} onEdit={onEdit} onFollowUp={onFollowUp} onTriage={onTriage} />
                                ))}
                            </div>
                            <div className="shrink-0 bg-white border-t border-slate-200">
                                <DataTableFooterMobile
                                    currentPage={store.currentPage}
                                    pageSize={store.pageSize}
                                    totalItems={store.totalItems}
                                    onPageChange={(page) => store.changePage(page)}
                                    onPageSizeChange={(size) => store.changePageSize(size)}
                                />
                            </div>
                        </div>
                    );
                }
                return null;
            }}
        </Observer>
    );
}

function ViewCard({ record, store, mode, onEdit, onFollowUp, onTriage }: {
    record: VisitTableItem,
    store: IVisitTableStore,
    mode: string,
    onEdit?: (id: number) => void,
    onFollowUp?: (id: number) => void,
    onTriage?: (id: number) => void
}) {
    const hasAdminActions = mode === "admin" && (onEdit || onFollowUp || onTriage);

    return (
        <div className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-3 relative">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <Checkbox
                        checked={store.selectedItems.has(record.id)}
                        onCheckedChange={() => store.toggleItemSelection(record.id)}
                    />
                    <h3 className="font-semibold text-base">Visit #{record.id}</h3>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                        {dayjs(record.visit_date).format(facilityConfig.dateFormat)}
                    </span>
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
                                        <Edit className="w-4 h-4 mr-2" /> Edit
                                    </DropdownMenuItem>
                                )}
                                {onFollowUp && (
                                    <DropdownMenuItem onClick={() => onFollowUp(record.id)} className="cursor-pointer">
                                        <CalendarPlus className="w-4 h-4 mr-2" /> Follow-up
                                    </DropdownMenuItem>
                                )}
                                {onTriage && (
                                    <DropdownMenuItem onClick={() => onTriage(record.id)} className="cursor-pointer">
                                        <CalendarPlus className="w-4 h-4 mr-2" /> Triage
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>

            {/* Content Fields */}
            <p className="text-gray-600 text-sm">
                <span className="font-medium">Category:</span> {record.visit_category || "-"}
            </p>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">Seen By:</span> {record.seen_by || "-"}
            </p>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">Next Visit:</span>{" "}
                {record.follow_up_date ? dayjs(record.follow_up_date).format(facilityConfig.dateFormat) : "-"}
            </p>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">Mode:</span> {record.consultation_mode || "-"}
            </p>

            {/* Footer Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-1">
                <button
                    onClick={() => store.printSingleVisit(record.id)}
                    className="flex items-center justify-center gap-2 py-2 px-4 bg-white text-slate-700 font-medium text-sm rounded-md border border-slate-300 hover:bg-slate-50 transition-colors"
                >
                    <Printer className="w-4 h-4" /> Print
                </button>

                {mode === "patient" && (
                    <button
                        onClick={() => store.viewVisit(record.id)}
                        className="flex items-center justify-center gap-2 py-2 px-4 bg-blue-600 text-white font-medium text-sm rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        <Eye className="w-4 h-4" /> View More
                    </button>
                )}
            </div>
        </div>
    );
}
