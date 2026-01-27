import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useBranchListStore } from "./store";
import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";
import { commonNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";

export function BranchTableView() {
    const store = useBranchListStore();
    const t = store.t;

    const columns = useMemo<ColumnDef<FacilityListItem>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => t('facilitySettings.fields.name.branchlabel', { ns: facilityMgmtNamespace }),
            cellRenderFn: (f) => f.branchName,
            width: { kind: "flex", min: 50 },
            sticky: "left",
        },
        {
            id: "type",
            headerRenderFn: () => t('facilitySettings.fields.type.branchtype', { ns: facilityMgmtNamespace }),
            cellRenderFn: (f) => f.branchType,
            width: { kind: "flex", min: 30 },
        },
        {
            id: "phone",
            headerRenderFn: () => t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace }),
            cellRenderFn: (f) => f.branchContactNumber,
            width: { kind: "flex", min: 20 },
        },
        {
            id: "city",
            headerRenderFn: () => t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace }),
            cellRenderFn: (f) => f.branchCity,
            width: { kind: "flex", min: 60 },
        },
        {
            id: "status",
            headerRenderFn: () => t('facilitySettings.fields.status.label', { ns: facilityMgmtNamespace }),
            cellRenderFn: (f) => <ActiveStatusBadge isActive={f.branchIsActive} />,
            width: { kind: "flex", min: 30 },
        },
        {
            id: "actions",
            headerRenderFn: () => t('actions', { ns: commonNamespace }),
            sticky: "right",
            cellRenderFn: (f) => (
                <ActionCell
                    actions={[
                        {
                            label: t('edit', { ns: commonNamespace }),
                            icon: Pencil,
                            onClick: () => store.navigateToEdit(f.facilityId, f.branchId),
                        },
                        {
                            label: t('delete', { ns: commonNamespace }),
                            icon: Trash2,
                            onClick: () => store.onClickDelete(f.facilityId, f.branchId),
                            variant: "destructive",
                        },
                    ]}
                />
            ),
            width: { kind: "flex", min: 120 },
        },
    ], [store, t]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.branchListState.isInit}
                isLoading={() => store.branchListState.isLoading}
                isError={() => store.branchListState.isError}
                isLoaded={() => store.branchListState.isLoaded}
                getError={() => store.branchListState.error as any}
                getData={() => store.branches}
                emptyRenderFn={() => (
                    <DataTableEmpty description="No branches found" />
                )}
                errorRenderFn={(error) => (
                    <DataTableError
                        message={error.message}
                        retryOptions={{ onRetry: () => store.loadBranches() }}
                    />
                )}
                onRowClick={(item) => store.navigateToEdit(item.facilityId, item.branchId)}
            />

            <Observer>
                {() =>
                    store.branchListState.isLoaded ? (
                        <DataTableFooter
                            currentPage={store.currentPage}
                            pageSize={store.pageSize}
                            totalItems={store.totalItems}
                            onPageChange={(p) => store.changePage(p)}
                            onPageSizeChange={(s) => store.changePageSize(s)}
                        />
                    ) : null
                }
            </Observer>

            {/* Delete Confirmation Dialog */}
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen || !store.deletingBranchId) {
                        return null;
                    }
                    return (
                        <DeleteConfirmationDialog
                            open={store.isDeleteConfirmationOpen}
                            onOpenChange={(open) => {
                                if (!open) store.closeDeleteConfirmation();
                            }}
                            title="Confirm Deletion"
                            description="Are you sure you want to delete this branch? This action cannot be undone."
                            onConfirm={() => store.deleteBranchAction()}
                        />
                    );
                }}
            </Observer>
        </>
    );
}