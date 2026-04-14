import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from '@/core/utils/date-fmt';
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import type { BranchListItem } from '@/domain/facilitymgmt/models/branch-list-item';
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb, PageCrumbSeparator } from "@/features/common/app-layout";
import { DataTableContainer } from '@/features/shared/components/containers/data-table-container';
import { ActiveStatusBadge } from '@/features/shared/components/badges/active-status-badge';
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/components';
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { WrappedCell } from '@/features/shared/components/table-cells/wrapped-cell';
import { adminFacilityListRoute } from "@/features/shared/routes/admin-routes";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Building, Building2, Edit, PowerOff } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useBranchListStore, type BranchListSortField } from "./store";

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

function makeSortTrailing(
    store: ReturnType<typeof useBranchListStore>,
    field: BranchListSortField,
    currentDir: () => SortDirection | null,
) {
    return () => (
        <Observer>
            {() => {
                const dir = currentDir();
                return (
                    <AscDescSort
                        key={dir ?? "NONE"}
                        value={toAscDescValue(dir)}
                        onChange={(v) => store.changeSort(field, fromAscDescValue(v))}
                    />
                );
            }}
        </Observer>
    );
}

//#region BranchListView
export function BranchListView() {
    return (
        <AdminMain>
            <Header />
            <DataTableContainer>
                <ListTable />
            </DataTableContainer>
        </AdminMain>
    );
}
//#endregion

//#region Header
function Header() {
    const store = useBranchListStore();
    const { t } = store;

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                {store.isFromFacilityContext ? (
                    <>
                        <PageCrumb
                            to={adminFacilityListRoute}
                            title={t("branchListPage.pageBreadcrumbs.facilities", { ns: facilityMgmtNamespace })}
                            icon={Building2}
                        />
                        <PageCrumbSeparator />
                        <PageCrumb title={formatHashedId(store.facilityId)} />
                        <PageCrumbSeparator />
                        <PageCrumb
                            title={t("branchListPage.pageTitle", { ns: facilityMgmtNamespace })}
                            icon={Building}
                        />
                    </>
                ) : (
                    <PageCrumb
                        title={t("branchListPage.pageTitle", { ns: facilityMgmtNamespace })}
                        icon={Building}
                    />
                )}
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-sm"
                    placeholder={t("branchListPage.searchPlaceholder", { ns: facilityMgmtNamespace })}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <FilterByStatusPopover
                    isActive={() => store.isActiveFilter}
                    onChange={(value) => store.changeActiveStatus(value)}
                />
                {store.canCreateBranch && (
                    <CreateButton
                        onClick={() => store.navigateToNewBranch()}
                        text={t("actions.createBranch", { ns: facilityMgmtNamespace })}
                    />
                )}
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}
//#endregion

//#region ListTable
function ListTable() {
    const store = useBranchListStore();
    const t = store.t;

    const columns: ColumnDef<BranchListItem>[] = [
        {
            id: 'branchId',
            headerRenderFn: () => t("branchListTable.id", { ns: facilityMgmtNamespace }),
            headerTrailing: makeSortTrailing(store, 'branchId', () => store.branchIdSort),
            cellRenderFn: (branch) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatHashedId(branch.branchId)}</span>,
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'name',
            headerRenderFn: () => t("branchListTable.name", { ns: facilityMgmtNamespace }),
            headerTrailing: makeSortTrailing(store, 'name', () => store.nameSort),
            cellRenderFn: (branch) => <WrappedCell className="text-[length:var(--data-tabe-font-size-default)]" text={branch.name} />,
            width: { kind: 'flex', weight: 1, min: 200, max: 350 },
        },
        {
            id: 'contactNumber',
            headerRenderFn: () => t("branchListTable.contactNumber", { ns: facilityMgmtNamespace }),
            cellRenderFn: (branch) => <span className="text-[length:var(--data-tabe-font-size-default)]">{branch.contactNumber ?? '-'}</span>,
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'status',
            headerRenderFn: () => t("branchListTable.status", { ns: facilityMgmtNamespace }),
            headerTrailing: makeSortTrailing(store, 'isActive', () => store.isActiveSort),
            cellRenderFn: (branch) => <ActiveStatusBadge isActive={branch.isActive} />,
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'createdAt',
            headerRenderFn: () => t("branchListTable.createdAt", { ns: facilityMgmtNamespace }),
            headerTrailing: makeSortTrailing(store, 'createdAt', () => store.createdAtSort),
            cellRenderFn: (branch) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatDate(branch.createdAt)}</span>,
            width: { kind: 'flex', weight: 1, min: 160 },
        },
    ];

    if (store.canEditBranch || store.canDeactivateBranch) {
        columns.push({
            id: 'actions',
            headerRenderFn: () => "",
            sticky: "right",
            width: { kind: 'fixed', value: 80 },
            cellRenderFn: (branch) => {
                const actions = [];
                if (store.canEditBranch) {
                    actions.push({
                        label: t("actions.edit", { ns: baseNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToBranchEdit(branch.branchId) }
                    });
                }
                if (branch.isActive && store.canDeactivateBranch) {
                    actions.push({
                        label: t("actions.deactivate", { ns: baseNamespace }),
                        icon: PowerOff,
                        onClick: () => { store.setDeactivatingBranch(branch); },
                        variant: "destructive" as const
                    });
                }
                return <ActionCell actions={actions} />;
            },
        });
    }

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.branchesListState.isInit}
                isLoading={() => store.branchesListState.isLoading}
                isError={() => store.branchesListState.isError}
                isLoaded={() => store.branchesListState.isLoaded}
                getError={() => store.branchesListState.error}
                getData={() => store.sortedBranches}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
                            retryOptions={{ onRetry: () => store.loadBranches() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    let messageKey: string;
                    if (store.hasSearchOrFilters) {
                        messageKey = 'branchListPage.empty.match';
                    } else if (store.isFromFacilityContext) {
                        messageKey = 'branchListPage.empty.facility';
                    } else {
                        messageKey = 'branchListPage.empty.default';
                    }
                    return (
                        <DataTableEmpty
                            description={t(messageKey, { ns: facilityMgmtNamespace })}
                        />
                    );
                }}
                onRowClick={(item) => {
                    if (store.canEditBranch) {
                        store.navigateToBranchEdit(item.branchId)
                    }
                }}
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
        </>
    );
}
//#endregion


