import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTimeRange } from "@/core/utils/date-fmt";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb } from "@/features/common/app-layout";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { canCreateFacilityUnavailability, canDeleteFacilityUnavailability, canEditFacilityUnavailability, canViewFacilityUnavailability } from "@/features/shared/permissions/facility-permissions";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { SearchInput } from "@/ui/components/search-input";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { CalendarOff, Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { commonNamespace, facilityAvailabilityNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
import { FacilityUnavailabilityContext, useFacilityUnavailabilityStore } from "./context";
import { FacilityUnavailabilityStore, type FacilityUnavailabilitySortField } from "./store";
import { FacilityUnavailabilityUpsertDrawer } from "./upsert-drawer";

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
    store: FacilityUnavailabilityStore,
    field: FacilityUnavailabilitySortField,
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

export default function FacilityUnavailabilityPage() {
    const { t } = useTranslation([facilityAvailabilityNamespace, commonNamespace]);
    const storeRef = useRef<FacilityUnavailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new FacilityUnavailabilityStore(t);
    }
    return (
        <FacilityUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </FacilityUnavailabilityContext.Provider>
    );
}

function PageInner() {
    const { t } = useTranslation([facilityAvailabilityNamespace, commonNamespace]);
    const store = useFacilityUnavailabilityStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;

    useEffect(() => {
        store.loadUnavailabilityList();
    }, []);

    if (!canViewFacilityUnavailability(sessionRole)) {
        return (
            <AdminMain centered={true}>
                <PageForbidden />
            </AdminMain>
        );
    }

    return (
        <AdminMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <PageCrumb
                        title={t("facilityHolidayListPage.title")}
                        icon={CalendarOff}
                    />
                </AdminTitleGroup>
                <div className="flex items-center gap-3">
                    <Observer>
                        {() => (
                            <SearchInput
                                className="flex-1 min-w-80"
                                value={store.searchQuery}
                                placeholder={t("facilityHolidayListPage.searchPlaceholder")}
                                onTextChanged={(text) => store.changeSearchQuery(text)}
                            />
                        )}
                    </Observer>
                    {canCreateFacilityUnavailability(sessionRole) && (
                        <CreateButton
                            onClick={() => store.openUpsertDrawer()}
                            text={t("facilityHolidayListPage.addAction")}
                        />
                    )}
                </div>
            </AdminPageHeaderBar>
            <DataTableContainer>
                <FacilityUnavailabilityTable />
                <FacilityUnavailabilityUpsertDrawer />
            </DataTableContainer>
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen) {
                        return null;
                    }
                    const deleteTransId = store.deletingTransId;
                    if (deleteTransId === null) {
                        return null;
                    }
                    return (<DeleteConfirmationDialog
                        open={store.isDeleteConfirmationOpen}
                        onOpenChange={(open) => {
                            if (!open) store.closeDeleteConfirmation();
                        }}
                        title={t("facilityHolidayListPage.delete.title")}
                        description={t("facilityHolidayListPage.delete.description")}
                        onConfirm={() => store.deleteUnavailability(deleteTransId)}
                    />);
                }}
            </Observer>
        </AdminMain>
    );
}

function DateCell({ item }: { item: FacilityUnavailability }) {
    const { t } = useTranslation([facilityAvailabilityNamespace, commonNamespace]);
    //const primaryText = formatDateRange(item.startDate, item.endDate);
    const isSameDay = isSameLocalDay(item.startDate, item.endDate);
    const primaryText = isSameDay ? formatDate(item.startDate) : `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`;

    let secondaryText = null;
    if (item.isFullDate) {
        //const isSameDay = isSameLocalDay(item.startDate, item.endDate);
        secondaryText = isSameDay ? t("facilityHolidayListTable.fullDay") : t("facilityHolidayListTable.allDays");
    } else if (item.startTime && item.endTime) {
        secondaryText = formatTimeRange(item.startTime, item.endTime);
    }
    return (
        <TwoColCell
            primaryText={primaryText}
            secondaryText={secondaryText}
        />
    );
}

function FacilityUnavailabilityTable() {
    const store = useFacilityUnavailabilityStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation([facilityAvailabilityNamespace, commonNamespace]);

    const columns = useMemo<ColumnDef<FacilityUnavailability>[]>(() => {
        const baseColumns: ColumnDef<FacilityUnavailability>[] = [
            {
                id: "unavailabilityDates",
                headerRenderFn: () => t("facilityHolidayListTable.period"),
                headerTrailing: makeSortTrailing(store, "startDate", () => store.startDateSort),
                cellRenderFn: (item: FacilityUnavailability) => (
                    <div className="flex flex-row gap-4 items-center">
                        <CalendarAvatar
                            textSizeClass="text-sm"
                            date={item.startDate}
                            monthClassName="text-[10px]"
                        />
                        <DateCell item={item} />
                    </div>
                ),
                width: { kind: "fixed", value: 350, min: 300 },
            },
            {
                id: "reason",
                headerRenderFn: () => t("facilityHolidayListTable.reason"),
                headerTrailing: makeSortTrailing(store, "reason", () => store.reasonSort),
                cellRenderFn: (item: FacilityUnavailability) => <OverflowCell text={item.reason} />,
                width: { kind: "flex", weight: 1, min: 200, max: 350 },
            },
        ];

        const canEdit = canEditFacilityUnavailability(sessionRole);
        const canDelete = canDeleteFacilityUnavailability(sessionRole);

        if (canEdit || canDelete) {
            baseColumns.push({
                id: "actions",
                headerRenderFn: () => "",
                sticky: 'right',
                cellRenderFn: (item: FacilityUnavailability) => (
                    <ActionCell
                        actions={[
                            ...(canEdit ? [{
                                label: t("facilityHolidayListTable.edit"),
                                icon: Edit,
                                onClick: () => store.onClickEdit(item.transId)
                            }] : []),
                            ...(canDelete ? [{
                                label: t("facilityHolidayListTable.delete"),
                                icon: Trash2,
                                onClick: () => store.onClickDelete(item.transId),
                                variant: "destructive" as const
                            }] : [])
                        ]}
                    />
                ),
                width: { kind: "flex", min: 120 },
            });
        }

        return baseColumns;
    }, [sessionRole, store, t]);
    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.unavailabilityListState.isInit}
                isLoading={() => store.unavailabilityListState.isLoading}
                isError={() => store.unavailabilityListState.isError}
                isLoaded={() => store.unavailabilityListState.isLoaded}
                getError={() => store.unavailabilityListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
                            retryOptions={{
                                onRetry: () => store.loadUnavailabilityList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description={t("facilityHolidayListPage.empty.noData")}
                    />
                )}
            />
            <Observer>
                {() => store.unavailabilityListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}
