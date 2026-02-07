// import { Observer } from "mobx-react-lite";
// import { AppError } from "@/core/error/app-error";
// import { facilityConfig } from "@/core/config/facility-config";
// import dayjs from "dayjs";
// import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
// import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
// import { Eye, Calendar, Printer, MoreVertical, Edit, CalendarPlus } from "lucide-react";
// import { Checkbox } from "@/ui/components/checkbox";
// import {
//     DropdownMenu,
//     DropdownMenuContent,
//     DropdownMenuItem,
//     DropdownMenuTrigger,
// } from "@/ui/components/dropdown-menu";
// import { type IVisitTableStore, type VisitTableItem } from "@/features/admin/patientmgmt/gynac/visit-table";

// interface MobileViewForGynaeProps {
//     store: IVisitTableStore;
//     mode: "admin" | "patient";
//     onEdit?: (id: number) => void;
//     onFollowUp?: (id: number) => void;
//     onTriage?: (id: number) => void;
// }

// export function MobileViewForGynae({ store, mode, onEdit, onFollowUp, onTriage }: MobileViewForGynaeProps) {
//     return (
//         <Observer>
//             {() => {
//                 const { appointmentsState } = store;

//                 if (appointmentsState.isLoading) {
//                     return (
//                         <div className="flex items-center justify-center h-full">
//                             <div className="text-gray-500">Loading...</div>
//                         </div>
//                     );
//                 }

//                 if (appointmentsState.isError) {
//                     const appError = AppError.fromAny(appointmentsState.error);
//                     return (
//                         <div className="p-4">
//                             <DataTableError
//                                 message={appError.message}
//                                 description={appError.description}
//                                 retryOptions={{
//                                     onRetry: () => store.loadAppointments(),
//                                 }}
//                             />
//                         </div>
//                     );
//                 }

//                 if (appointmentsState.isLoaded) {
//                     const records = store.paginatedAppointments;
//                     if (records.length === 0) {
//                         return (
//                             <div className="flex items-center justify-center h-full">
//                                 <DataTableEmpty description="No appointments found" />
//                             </div>
//                         );
//                     }

//                     const allSelected = records.length > 0 && records.every((item) => store.selectedItems.has(item.id));

//                     return (
//                         <div className="flex flex-col h-full min-h-0">
//                             <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
//                                 <div className="flex items-center gap-3">
//                                     <Checkbox
//                                         checked={allSelected}
//                                         onCheckedChange={(checked) => {
//                                             if (checked) store.selectAllItems();
//                                             else store.clearSelection();
//                                         }}
//                                         id="select-all-mobile"
//                                     />
//                                     <label htmlFor="select-all-mobile" className="text-sm font-semibold text-slate-700">
//                                         Select All
//                                     </label>
//                                 </div>
//                                 {store.selectedItems.size > 0 && (
//                                     <button
//                                         onClick={() => store.printSelectedVisits()}
//                                         className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
//                                     >
//                                         Print ({store.selectedItems.size})
//                                     </button>
//                                 )}
//                             </div>
//                             <div className="flex-1 overflow-y-auto p-2 space-y-3">
//                                 {records.map((record) => (
//                                     <ViewCard key={record.id} record={record} store={store} mode={mode} onEdit={onEdit} onFollowUp={onFollowUp} onTriage={onTriage} />
//                                 ))}
//                             </div>
//                             <div className="shrink-0 bg-white border-t border-slate-200">
//                                 <DataTableFooterMobile
//                                     currentPage={store.currentPage}
//                                     pageSize={store.pageSize}
//                                     totalItems={store.totalItems}
//                                     onPageChange={(page) => store.changePage(page)}
//                                     onPageSizeChange={(size) => store.changePageSize(size)}
//                                 />
//                             </div>
//                         </div>
//                     );
//                 }
//                 return null;
//             }}
//         </Observer>
//     );
// }

// function ViewCard({ record, store, mode, onEdit, onFollowUp, onTriage }: {
//     record: VisitTableItem,
//     store: IVisitTableStore,
//     mode: string,
//     onEdit?: (id: number) => void,
//     onFollowUp?: (id: number) => void,
//     onTriage?: (id: number) => void
// }) {
//     const hasAdminActions = mode === "admin" && (onEdit || onFollowUp || onTriage);

//     return (
//         <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col relative transition-shadow hover:shadow-md">
//             {/* Gradient Accent Line */}
//             <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-gradient-to-b from-blue-500 to-indigo-600" />

//             <div className="p-4 pl-6 flex flex-col gap-4">
//                 {/* Header: Checkbox + Date + Admin Menu */}
//                 <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                         <Checkbox
//                             checked={store.selectedItems.has(record.id)}
//                             onCheckedChange={() => store.toggleItemSelection(record.id)}
//                         />
//                         <div className="flex items-center gap-2 ml-1">
//                             <span className="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">
//                                 #{record.id}
//                             </span>
//                             <span className="text-slate-300">|</span>
//                             <div className="flex items-center gap-1.5">
//                                 <span className="text-xs font-medium text-slate-500">V Date:</span>
//                                 <span className="text-xs font-semibold text-slate-700 leading-tight whitespace-nowrap">
//                                     {dayjs(record.visit_date).format(facilityConfig.dateFormat)}
//                                 </span>
//                             </div>
//                         </div>
//                     </div>

//                     {hasAdminActions && (
//                         <div className="-mr-2">
//                             <DropdownMenu>
//                                 <DropdownMenuTrigger asChild>
//                                     <button className="p-2 text-slate-400 hover:text-slate-700 focus:outline-none transition-colors">
//                                         <MoreVertical className="w-5 h-5" />
//                                     </button>
//                                 </DropdownMenuTrigger>
//                                 <DropdownMenuContent align="end" className="w-48 bg-white z-50 shadow-lg border border-slate-100 rounded-lg">
//                                     {onEdit && (
//                                         <DropdownMenuItem onClick={() => onEdit(record.id)} className="cursor-pointer py-2 focus:bg-slate-50">
//                                             <Edit className="w-4 h-4 mr-2 text-slate-500" /> Edit
//                                         </DropdownMenuItem>
//                                     )}
//                                     {onFollowUp && (
//                                         <DropdownMenuItem onClick={() => onFollowUp(record.id)} className="cursor-pointer py-2 focus:bg-slate-50">
//                                             <CalendarPlus className="w-4 h-4 mr-2 text-slate-500" /> Follow-up
//                                         </DropdownMenuItem>
//                                     )}
//                                     {onTriage && (
//                                         <DropdownMenuItem onClick={() => onTriage(record.id)} className="cursor-pointer py-2 focus:bg-slate-50">
//                                             <CalendarPlus className="w-4 h-4 mr-2 text-slate-500" /> Triage
//                                         </DropdownMenuItem>
//                                     )}
//                                 </DropdownMenuContent>
//                             </DropdownMenu>
//                         </div>
//                     )}
//                 </div>

//                 {/* Info Grid 1: Seen By / Next Visit */}
//                 <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
//                     <div>
//                         <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1.5">Seen By</span>
//                         <span className="text-sm font-medium text-slate-700 block truncate" title={record.seen_by}>{record.seen_by}</span>
//                     </div>
//                     <div>
//                         <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1.5">Next Visit</span>
//                         <div className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
//                             {record.follow_up_date ? (
//                                 <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-green-50 text-green-700 border border-green-100 text-xs font-medium">
//                                     <CalendarPlus className="w-3 h-3" />
//                                     {dayjs(record.follow_up_date).format(facilityConfig.dateFormat)}
//                                 </span>
//                             ) : (
//                                 <span className="text-slate-400 font-normal">-</span>
//                             )}
//                         </div>
//                     </div>
//                 </div>

//                 {/* Info Grid 2: Category / Mode */}
//                 <div className="grid grid-cols-2 gap-4">
//                     <div>
//                         <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1.5">Category</span>
//                         {record.visit_category ? (
//                             <span className="inline-flex items-center px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-100 text-xs font-medium">
//                                 {record.visit_category}
//                             </span>
//                         ) : <span className="text-sm text-slate-400">-</span>}
//                     </div>
//                     <div>
//                         <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1.5">Mode</span>
//                         {record.consultation_mode ? (
//                             <span className="inline-flex items-center px-2 py-1 rounded bg-purple-50 text-purple-700 border border-purple-100 text-xs font-medium">
//                                 {record.consultation_mode}
//                             </span>
//                         ) : <span className="text-sm text-slate-400">-</span>}
//                     </div>
//                 </div>

//                 {/* Footer Buttons: Print & View More */}
//                 <div className="flex items-center gap-3 pt-4 mt-2 border-t border-slate-100">
//                     <button
//                         onClick={() => store.printSingleVisit(record.id)}
//                         className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white text-slate-600 font-semibold text-xs uppercase tracking-wide rounded-lg border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm active:scale-[0.98]"
//                     >
//                         <Printer className="w-4 h-4" /> Print
//                     </button>

//                     {mode === "patient" && (
//                         <button
//                             onClick={() => store.viewVisit(record.id)}
//                             className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs uppercase tracking-wide rounded-lg shadow-md shadow-blue-200 hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all active:scale-[0.98]"
//                         >
//                             <Eye className="w-4 h-4" /> View More
//                         </button>
//                     )}
//                 </div>
//             </div>
//         </div>
//     )
// }
