import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import type { BranchListItem } from '@/domain/facilitymgmt/models/branch-list-item';
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { ActiveStatusBadge } from '@/features/shared/components/badges/active-status-badge';
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Building, Edit } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useBranchListStore } from "./store";

//#region BranchListView
// Code Review: COMPLETED
export function BranchListView() {
    return (
        <AdminMain>
            <Header />
            <ListTable />
        </AdminMain>
    );
}
//#endregion

//#region Header
// Code Review: COMPLETED
function Header() {
    const store = useBranchListStore();
    const { t } = store;
    return (<AdminPageHeaderBar>
        <AdminTitleGroup>
            <AdminPageCrumb
                title={t("branchListPage.pageTitle", { ns: facilityMgmtNamespace })}
                icon={Building}
            />
        </AdminTitleGroup>
        <AdminActionsGroup className="flex-1 justify-end">
            <SearchInput
                className="w-full max-w-sm"
                placeholder={t("branchListPage.searchPlaceholder", { ns: facilityMgmtNamespace })}
                onTextChanged={(text) => store.changeSearchQuery(text)}
            />
            <CreateButton
                onClick={() => store.navigateToNewBranch()}
                text={t("actions.createBranch", { ns: facilityMgmtNamespace })}
            />
        </AdminActionsGroup>
    </AdminPageHeaderBar>);
}
//#endregion

//#region ListTable
// Code Review: COMPLETED
function ListTable() {
    const store = useBranchListStore();
    const t = store.t;

    const columns: ColumnDef<BranchListItem>[] = [
        {
            id: 'branchId',
            headerRenderFn: () => t("branchListTable.id", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => formatHashedId(branch.branchId),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'name',
            headerRenderFn: () => t("branchListTable.name", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => branch.name,
            width: { kind: 'flex', weight: 1, min: 200 },
        },
        {
            id: 'contactNumber',
            headerRenderFn: () => t("branchListTable.contactNumber", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => branch.contactNumber ?? '-',
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'status',
            headerRenderFn: () => t("branchListTable.status", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => <ActiveStatusBadge isActive={branch.isActive} />,
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'createdAt',
            headerRenderFn: () => t("branchListTable.createdAt", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => formatDate(branch.createdAt),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'actions',
            headerRenderFn: () => "",
            sticky: "right",
            width: { kind: 'flex', weight: 1, min: 80 },
            cellRenderFn: (branch) => {
                const actions = [
                    {
                        label: t("actions.edit", { ns: baseNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToBranchEdit(branch.branchId) }
                    }
                ];
                return <ActionCell actions={actions} />;
            },
        }
    ];

    return (
        <AdminDataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.branchesListState.isInit}
                isLoading={() => store.branchesListState.isLoading}
                isError={() => store.branchesListState.isError}
                isLoaded={() => store.branchesListState.isLoaded}
                getError={() => store.branchesListState.error}
                getData={() => store.branchesListState.value.content}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadBranches() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    let description: string;
                    if (store.hasSearchOrFilters) {
                        description = t("branchListPage.noResultsDescription", { ns: facilityMgmtNamespace });
                    }
                    else {
                        description = t("branchListPage.noDataDescription", { ns: facilityMgmtNamespace });
                    }
                    return (
                        <DataTableEmpty
                            description={description}
                        />
                    );
                }}
                onRowClick={(item) => store.navigateToBranchEdit(item.branchId)}
            />
            <Observer>
                {() => store.branchesListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.totalItems}
                        onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                        onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                    />
                ) : null}
            </Observer>
        </AdminDataTableContainer>
    );
}
//#endregion
