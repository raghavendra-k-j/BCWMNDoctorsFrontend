import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import type { FacilityListItem } from '@/domain/facilitymgmt/models/facility-list-item';
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { DataTableContainer } from '@/features/shared/components/containers/data-table-container';
import { ActiveStatusBadge } from '@/features/shared/components/badges/active-status-badge';
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/components';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { WrappedCell } from '@/features/shared/components/table-cells/wrapped-cell';
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Building, Building2, Edit, Network } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useFacilityListStore } from "./store";

//#region FacilityListView
// Code Review: COMPLETED
export function FacilityListView() {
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
    const store = useFacilityListStore();
    const { t } = store;
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t("facilityListPage.pageTitle", { ns: facilityMgmtNamespace })}
                    icon={Building2}
                />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-sm"
                    placeholder={t("facilityListPage.searchPlaceholder", { ns: facilityMgmtNamespace })}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <FilterByStatusPopover
                    isActive={() => store.isActiveFilter}
                    onChange={(value) => store.changeActiveStatus(value)}
                />
                <CreateButton
                    onClick={() => store.navigateToNewFacility()}
                    text={t("actions.createFacility", { ns: facilityMgmtNamespace })}
                />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}
//#endregion

//#region ListTable
// Code Review: COMPLETED
function ListTable() {
    const store = useFacilityListStore();
    const t = store.t;

    const columns: ColumnDef<FacilityListItem>[] = [
        {
            id: 'facilityId',
            headerRenderFn: () => t("facilityListTable.id", { ns: facilityMgmtNamespace }),
            cellRenderFn: (facility) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatHashedId(facility.facilityId)}</span>,
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'name',
            headerRenderFn: () => t("facilityListTable.name", { ns: facilityMgmtNamespace }),
            cellRenderFn: (facility) => <WrappedCell className="text-[length:var(--data-tabe-font-size-default)]" text={facility.name} />,
            width: { kind: 'flex', weight: 1, min: 200, max: 350 },
        },
        {
            id: 'createdAt',
            headerRenderFn: () => t("facilityListTable.createdAt", { ns: facilityMgmtNamespace }),
            cellRenderFn: (facility) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatDate(facility.createdAt)}</span>,
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'status',
            headerRenderFn: () => t("facilityListTable.status", { ns: facilityMgmtNamespace }),
            cellRenderFn: (facility) => <ActiveStatusBadge isActive={facility.isActive} />,
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'actions',
            headerRenderFn: () => "",
            sticky: "right",
            width: { kind: 'flex', weight: 1, min: 80 },
            cellRenderFn: (facility) => {
                const actions = [
                    {
                        label: t("actions.edit", { ns: baseNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToFacilityEdit(facility.facilityId) }
                    },
                    {
                        label: t("actions.viewBranches", { ns: facilityMgmtNamespace }),
                        icon: Network,
                        onClick: () => { store.navigateToViewBranches(facility.facilityId) }
                    },
                    {
                        label: t("actions.createBranch", { ns: facilityMgmtNamespace }),
                        icon: Building,
                        onClick: () => { store.navigateToCreateBranch(facility.facilityId) }
                    }
                ];
                return <ActionCell actions={actions} />;
            },
        }
    ];

    return (
        <DataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.facilitiesListState.isInit}
                isLoading={() => store.facilitiesListState.isLoading}
                isError={() => store.facilitiesListState.isError}
                isLoaded={() => store.facilitiesListState.isLoaded}
                getError={() => store.facilitiesListState.error}
                getData={() => store.facilitiesListState.value.content}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
                            retryOptions={{ onRetry: () => store.loadFacilities() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    let description: string;
                    if (store.hasSearchOrFilters) {
                        description = t("facilityListPage.noResultsDescription", { ns: facilityMgmtNamespace });
                    }
                    else {
                        description = t("facilityListPage.noDataDescription", { ns: facilityMgmtNamespace });
                    }
                    return (
                        <DataTableEmpty
                            description={description}
                        />
                    );
                }}
                onRowClick={(item) => store.navigateToFacilityEdit(item.facilityId)}
            />
            {/* Footer */}
            <Observer>
                {() => store.facilitiesListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.pageNumber}
                        pageSize={store.pageSize}
                        totalItems={store.totalItems}
                        onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                        onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                    />
                ) : null}
            </Observer>
        </DataTableContainer>
    );
}
//#endregion
