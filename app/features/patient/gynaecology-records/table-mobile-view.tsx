import { Observer } from "mobx-react-lite";
import { AppError } from "@/core/error/app-error";
import { facilityConfig } from "@/core/config/facility-config";
import dayjs from "dayjs";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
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
    return (
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-slate-900 font-semibold">
                    <Checkbox
                        checked={store.selectedItems.has(record.id)}
                        onCheckedChange={() => store.toggleItemSelection(record.id)}
                    />
                    <div className="flex items-center gap-2">
                        <h6>VisitDate:-</h6>
                        <Calendar className="w-4 h-4 text-blue-600" />
                        {dayjs(record.visit_date).format(facilityConfig.dateFormat)}
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="p-2 -mr-2 text-black hover:text-slate-700 focus:outline-none">
                            <MoreVertical className="w-4 h-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-white z-50">
                        <DropdownMenuItem onClick={() => store.printSingleVisit(record.id)} className="cursor-pointer">
                            <Printer className="w-4 h-4 mr-2" /> Print
                        </DropdownMenuItem>
                        {mode === "patient" && (
                            <DropdownMenuItem onClick={() => store.viewVisit(record.id)} className="cursor-pointer">
                                <Eye className="w-4 h-4 mr-2" /> View Details
                            </DropdownMenuItem>
                        )}
                        {mode === "admin" && onEdit && (
                            <DropdownMenuItem onClick={() => onEdit(record.id)} className="cursor-pointer">
                                <Edit className="w-4 h-4 mr-2" /> Edit
                            </DropdownMenuItem>
                        )}
                        {mode === "admin" && onFollowUp && (
                            <DropdownMenuItem onClick={() => onFollowUp(record.id)} className="cursor-pointer">
                                <CalendarPlus className="w-4 h-4 mr-2" /> Follow-up
                            </DropdownMenuItem>
                        )}
                        {mode === "admin" && onTriage && (
                            <DropdownMenuItem onClick={() => onTriage(record.id)} className="cursor-pointer">
                                <CalendarPlus className="w-4 h-4 mr-2" /> Triage
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1 tracking-wider">SEEN BY</span>
                    <span className="text-slate-800 font-medium text-sm">{record.seen_by}</span>
                </div>
                <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1 tracking-wider">VITALS</span>
                    <div className="text-slate-800 text-sm font-medium">
                        {record.bp ? <span className="mr-2">BP: {record.bp}</span> : null}
                        {record.weight ? <span>{record.weight} kg</span> : null}
                        {!record.bp && !record.weight && "-"}
                    </div>
                </div>
            </div>

            {record.complaints && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1 tracking-wider">COMPLAINTS</span>
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-3 italic">
                        {record.complaints}
                    </p>
                </div>
            )}

            <div className="pt-3 border-t border-slate-100 mt-2">
                <div className="text-xs text-slate-400 font-medium">
                    {record.follow_up_date ? `Follow-up: ${dayjs(record.follow_up_date).format(facilityConfig.dateFormat)}` : "No follow-up"}
                </div>
            </div>
        </div>
    )
}
