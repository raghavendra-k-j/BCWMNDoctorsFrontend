import { Observer } from "mobx-react-lite";
import { DataTable, type ColumnDef, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2 } from "lucide-react";
import { useDoctorFeeListStore } from "./context";
import { type DoctorFee, DoctorFeeStatus } from "@/domain/doctor-fee-management/models/model";
import { toAppError } from "@/core/error/app-error-factory";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";

export function DoctorFeeTable() {
    const store = useDoctorFeeListStore();

    const columns: ColumnDef<DoctorFee>[] = [
        {
            id: "branch",
            headerRenderFn: () => "Branch",
            cellRenderFn: (r) => r.branchName,
            width: { kind: "flex", weight: 1, min: 150 },
        },
        {
            id: "doctor",
            headerRenderFn: () => "Doctor",
            cellRenderFn: (r) => r.doctorName,
            width: { kind: "flex", weight: 1.5, min: 200 },
        },
        {
            id: "mode",
            headerRenderFn: () => "Mode",
            cellRenderFn: (r) => (
                <Badge variant="outline">{r.mode}</Badge>
            ),
            width: { kind: "flex", weight: 0.8, min: 100 },
        },
        {
            id: "type",
            headerRenderFn: () => "Type",
            cellRenderFn: (r) => r.type,
            width: { kind: "flex", weight: 1, min: 140 },
        },
        {
            id: "fees",
            headerRenderFn: () => "Fees",
            cellRenderFn: (r) => <span className="font-medium">₹ {r.fees}</span>,
            width: { kind: "flex", weight: 0.8, min: 100 },
        },
        {
            id: "status",
            headerRenderFn: () => "Status",
            cellRenderFn: (r) => (
                <Badge variant={r.status === DoctorFeeStatus.Active ? "success" as any : "secondary"}>
                    {r.status}
                </Badge>
            ),
            width: { kind: "flex", weight: 0.8, min: 100 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            sticky: "right",
            width: { kind: "flex", weight: 0.8, min: 120 },
            cellRenderFn: (r) => (
                <div className="flex gap-1">
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => alert(`Edit ${r.id}`)}
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                        <Edit size={16} />
                    </Button>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => store.deleteFee(r.id)}
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        <Trash2 size={16} />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AdminDataTableContainer>
            <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
                {/* DESKTOP TABLE */}
                <div className="hidden sm:flex flex-col min-h-0 flex-1">
                    <Observer>
                        {() => (
                            <DataTable
                                columns={columns}
                                isInit={() => store.listState.isInit}
                                isLoading={() => store.listState.isLoading}
                                isError={() => store.listState.isError}
                                isLoaded={() => store.listState.isLoaded}
                                getError={() => store.listState.error}
                                getData={() => store.filteredItems}
                                emptyRenderFn={() => <DataTableEmpty description="No doctor fees found matching your criteria." />}
                                errorRenderFn={(err) => {
                                    const appError = toAppError(err);
                                    return <DataTableError message={appError.message} description={appError.description} />;
                                }}
                            />
                        )}
                    </Observer>
                </div>

                {/* MOBILE VIEW (Dummy matching for now, as user requested UI match) */}
                <div className="block sm:hidden flex-1 overflow-y-auto p-4 space-y-4">
                    <Observer>
                        {() => {
                            if (store.listState.isLoading) return <div>Loading...</div>;
                            if (store.listState.isLoaded) {
                                return (
                                    <>
                                        {store.filteredItems.map(item => (
                                            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border space-y-3">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h3 className="font-semibold text-lg">{item.doctorName}</h3>
                                                        <p className="text-sm text-gray-500">{item.branchName}</p>
                                                    </div>
                                                    <Badge variant={item.status === DoctorFeeStatus.Active ? "success" as any : "secondary"}>{item.status}</Badge>
                                                </div>
                                                <div className="flex justify-between text-sm text-gray-600">
                                                    <span>{item.type} ({item.mode})</span>
                                                    <span className="font-bold text-gray-900">₹ {item.fees}</span>
                                                </div>
                                                <div className="flex gap-2 pt-2 border-t">
                                                    <Button size="sm" variant="outline" className="flex-1" onClick={() => alert(`Edit ${item.id}`)}>Edit</Button>
                                                    <Button size="sm" variant="outline" className="flex-1 text-red-600" onClick={() => store.deleteFee(item.id)}>Delete</Button>
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                )
                            }
                            return null;
                        }}
                    </Observer>
                </div>

                {/* DESKTOP FOOTER */}
                <div className="hidden sm:block border-t bg-white">
                    <Observer>
                        {() =>
                            store.listState.isLoaded ? (
                                <DataTableFooter
                                    currentPage={store.currentPage}
                                    pageSize={store.pageSize}
                                    totalItems={store.listState.value!.length}
                                    onPageChange={(pageNumber) => store.setCurrentPage(pageNumber)}
                                    onPageSizeChange={(pageSize) => store.setPageSize(pageSize)}
                                />
                            ) : null
                        }
                    </Observer>
                </div>

                {/* MOBILE FOOTER */}
                <div className="block sm:hidden border-t bg-white">
                    <Observer>
                        {() =>
                            store.listState.isLoaded ? (
                                <DataTableFooterMobile
                                    currentPage={store.currentPage + 1}
                                    pageSize={store.pageSize}
                                    totalItems={store.listState.value!.length}
                                    onPageChange={(pageNumber) => store.setCurrentPage(pageNumber - 1)}
                                    onPageSizeChange={(pageSize) => store.setPageSize(pageSize)}
                                />
                            ) : null
                        }
                    </Observer>
                </div>
            </div>
        </AdminDataTableContainer>
    );
}
