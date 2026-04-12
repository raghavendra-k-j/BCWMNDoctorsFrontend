import { ApptPatientListTabStatus } from "@/domain/appt/models/query-appt-models";
import { FilterTabs, type FilterTabOption } from "@/features/common/apptmgmt/appt-list/filter-tabs";
import { formatFullName } from "@/core/utils/name";
import { useSessionStore } from "@/features/session/context";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { PatientAppBarLeading, PatientAppBarTitle, PatientPageAppBar } from "@/features/shared/components/patient-containers/page-appbar";
import { PatientPageContainer } from "@/features/shared/components/patient-containers/page-container";
import { apptMgmtNamespace, patientNamespace } from "@/i18n/namespaces";
import { Calendar, SlidersHorizontal } from "lucide-react";
import { runInAction } from "mobx";
import { Observer } from 'mobx-react-lite';
import { useEffect, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors } from "@/features/common/appointment-filter/store";
import { DateFilterTabs } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { ApptListTable } from "../../../common/apptmgmt/appt-list/appt-list-table";
import { ApptAdvancedFilterDrawer } from "./filters";
import { MobileFilterChips } from "./mobile-filter-chips";
import { MobileApptList } from "./mobile-list";
import { ApptListContext, ApptListStore, useApptListStore } from "./store";

export default function PatientApptListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([patientNamespace, apptMgmtNamespace]);
    const sessionStore = useSessionStore();
    const patientId = sessionStore.patientUser.userId.toString();

    const store = useMemo(() => new ApptListStore({ t, navigate, patientId }), [t, navigate, patientId]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ApptListContext.Provider value={store}>
            <PatientPageContainer scrollable={false}>
                <ApptPageHeader />

                {/* ─── Mobile View ─── */}
                <div className="sm:hidden flex-1 flex flex-col overflow-hidden">
                    <MobileFilterChips />
                    <div className="flex-1 overflow-y-auto">
                        <MobileApptList
                            store={store}
                            onViewAppt={(id) => store.navigateToAppointmentDetails(id)}
                        />
                    </div>
                </div>

                {/* ─── Desktop View (unchanged) ─── */}
                <div className="hidden sm:flex flex-col flex-1 min-h-0">
                    <DataTableContainer>
                        <ApptFiltersBar />
                        <div className="flex flex-col flex-1 overflow-hidden">
                            <Observer>
                                {() => (
                                    <ApptListTable
                                        t={t}
                                        showPatientColumn={false}
                                        showDoctorColumn={true}
                                        showViewAppt={true}
                                        showCancelAppt={false}
                                        showRescheduleAppt={false}
                                        showViewReports={true}
                                        canManageExpiredAppt={false}
                                        isApptLive={(apptId) => store.isApptLive(apptId)}

                                        isInit={() => store.apptsListState.isInit}
                                        isLoading={() => store.apptsListState.isLoading}
                                        isError={() => store.apptsListState.isError}
                                        isLoaded={() => store.apptsListState.isLoaded}
                                        getError={() => store.apptsListState.error}
                                        getData={() => store.apptsListState.value.content}

                                        hasSearchOrFilters={() => store.hasSearchOrFilters}

                                        onRetry={() => store.loadAppts()}
                                        onViewAppt={(id) => store.navigateToAppointmentDetails(id)}
                                        onCancelAppt={() => { }}
                                        onRescheduleAppt={() => { }}
                                        onUploadReports={(id) => store.navigateToUploadReport(id)}

                                        currentPage={() => store.currentPage}
                                        pageSize={() => store.pageSize}
                                        totalItems={() => store.apptListStateValue.totalElements}
                                        onPageChange={(page: number) => store.changePageNumber(page)}
                                        onPageSizeChange={(size: number) => store.changePageSize(size)}

                                        patientNameSort={null}
                                        doctorNameSort={store.displayedDoctorNameSort}
                                        apptDateSort={store.displayedApptDateSort}
                                        createdDateSort={store.displayedCreatedDateSort}
                                        onSortChange={(field, direction) => store.changeSort(field as any, direction)}
                                    />
                                )}
                            </Observer>
                        </div>
                    </DataTableContainer>
                </div>

                <ApptAdvancedFilterDrawer />
            </PatientPageContainer>
        </ApptListContext.Provider>
    );
}

// ─── App Bar ─────────────────────────────────────────────────────────────────

function ApptPageHeader() {
    const { t } = useTranslation([patientNamespace, apptMgmtNamespace]);
    const store = useApptListStore();

    return (
        <PatientPageAppBar
            leading={
                <PatientAppBarLeading>
                    <Calendar className="size-4" />
                    <PatientAppBarTitle>
                        {t('appointments.title', {
                            ns: apptMgmtNamespace,
                            defaultValue: 'Appointments'
                        })}
                    </PatientAppBarTitle>
                </PatientAppBarLeading>
            }
            className="gap-4"
        >
            {/* Hidden on mobile, visible from md and above */}
            <div className="flex-1 hidden md:flex justify-center items-center gap-2 min-w-0 px-2">
                <Observer>
                    {() => (
                        <>
                            <DateFilterTabs
                                activeTab={store.selectedDateFilter}
                                onTabChange={(type) =>
                                    store.changeSelectedDateFilter(type)
                                }
                            />

                            <div className="min-w-[220px] max-w-[400px] flex-1 overflow-hidden">
                                <PersonSelector<StaffListItem>
                                    title={t("filters.selectDoctors", { ns: apptMgmtNamespace })}
                                    placeholder={t("filters.searchDoctorsPlaceholder", { ns: apptMgmtNamespace })}
                                    className="!text-sm"
                                    loadOptions={useCallback((query: string) =>
                                        loadDoctors(
                                            store.doctorPageNumber,
                                            store.doctorPageSize,
                                            query
                                        ).then((res) => {
                                            runInAction(() => {
                                                store.doctorTotalItems = res.totalElements;
                                            });
                                            return res.content;
                                        }), [store, store.doctorPageNumber, store.doctorPageSize])
                                    }
                                    selectedIds={store.doctorIdFilters}
                                    labelCache={store.labelCache}
                                    onLabelsLoaded={(labels) =>
                                        store.updateLabels(labels)
                                    }
                                    onSelectionChange={(ids) => {
                                        store.changeDoctorFilter(ids);
                                    }}
                                    maxSelection={PERSON_SELECTOR_MAX_LENGTH}
                                    getKey={(d) => d.staffId}
                                    getLabel={(d) => formatFullName(d.firstName, d.lastName, d.salutation)}
                                    getSecondaryLabel={(d) => d.phone || ""}
                                    initialMessage={t("filters.personSelectorInitialMessage", { ns: apptMgmtNamespace })}
                                    displayMode={
                                        store.doctorIdFilters.length > 0
                                            ? "count"
                                            : "list"
                                    }
                                    countLabel="selected doctors"
                                    pagination={{
                                        currentPage: store.doctorPageNumber,
                                        pageSize: store.doctorPageSize,
                                        totalItems: store.doctorTotalItems,
                                        onPageChange: (page) =>
                                            store.changeDoctorPageNumber(page),
                                        onPageSizeChange: (size) =>
                                            store.changeDoctorPageSize(size),
                                    }}
                                />
                            </div>
                        </>
                    )}
                </Observer>
            </div>

            {/* Actions section (visible on all screen sizes) */}
            <div className="flex-none flex items-center justify-end gap-2">
                <Observer>
                    {() => (
                        <Button
                            variant="primary-outlined"
                            size="sm"
                            className="gap-2 h-9"
                            onClick={() =>
                                store.setAdvancedFilterDrawerOpen(true)
                            }
                        >
                            <SlidersHorizontal className="size-4" />

                            {store.filterCount > 0 && (
                                <Badge
                                    variant="default"
                                    className="px-1.5 py-0 h-5 min-w-[20px] justify-center"
                                >
                                    {store.filterCount}
                                </Badge>
                            )}
                        </Button>
                    )}
                </Observer>
            </div>
        </PatientPageAppBar>
    );
}

// ─── Desktop Filters Bar (unchanged, hidden on mobile) ───────────────────────

function ApptFiltersBar() {
    const store = useApptListStore();
    const { t } = store;

    const getCountForStatus = (status: ApptPatientListTabStatus): number => {
        const counts = store.statusCounts;
        switch (status) {
            case ApptPatientListTabStatus.ALL:
                return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired + counts.expired;
            case ApptPatientListTabStatus.PENDING_PAYMENT:
                return counts.paymentPending;
            case ApptPatientListTabStatus.CONFIRMED:
                return counts.confirmed;
            case ApptPatientListTabStatus.COMPLETED:
                return counts.completed;
            case ApptPatientListTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
            case ApptPatientListTabStatus.EXPIRED:
                return counts.expired;
            default:
                return 0;
        }
    };

    const getTabStyle = (status: ApptPatientListTabStatus) => {
        const baseActive = "bg-white shadow-sm ring-1 ring-black/5 font-bold";
        let activeText = "";
        let activeBadge = "";

        switch (status) {
            case ApptPatientListTabStatus.PENDING_PAYMENT:
                activeText = "text-amber-700";
                activeBadge = "bg-amber-100 text-amber-800";
                break;
            case ApptPatientListTabStatus.CONFIRMED:
                activeText = "text-blue-700";
                activeBadge = "bg-blue-100 text-blue-800";
                break;
            case ApptPatientListTabStatus.COMPLETED:
                activeText = "text-emerald-700";
                activeBadge = "bg-emerald-100 text-emerald-800";
                break;
            case ApptPatientListTabStatus.CANCELLED:
                activeText = "text-red-700";
                activeBadge = "bg-red-100 text-red-800";
                break;
            case ApptPatientListTabStatus.EXPIRED:
                activeText = "text-gray-700";
                activeBadge = "bg-gray-100 text-gray-800";
                break;
            case ApptPatientListTabStatus.ALL:
            default:
                activeText = "text-primary-700";
                activeBadge = "bg-primary-100 text-primary-800";
                break;
        }
        return {
            colorClass: `${baseActive} ${activeText}`,
            badgeClass: activeBadge
        };
    };

    return (
        <Observer>
            {() => {
                const tabs: FilterTabOption<ApptPatientListTabStatus>[] = [
                    { label: t("filters.statusTabs.all", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.ALL },
                    { label: t("filters.statusTabs.pendingPayment", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.PENDING_PAYMENT },
                    { label: t("filters.statusTabs.confirmed", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.CONFIRMED },
                    { label: t("filters.statusTabs.completed", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.COMPLETED },
                    { label: t("filters.statusTabs.cancelled", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.CANCELLED },
                    { label: t("filters.statusTabs.expired", { ns: apptMgmtNamespace }), value: ApptPatientListTabStatus.EXPIRED },
                ].map(tab => {
                    const style = getTabStyle(tab.value);
                    return {
                        ...tab,
                        count: getCountForStatus(tab.value),
                        colorClass: style.colorClass,
                        badgeClass: style.badgeClass
                    };
                });

                return (
                    <div className="flex items-center border-b border-default pr-3">
                        <div className="overflow-x-auto snap-x scrollbar-hide flex-1">
                            <div className="flex items-center gap-3 px-3 py-2 min-w-max sm:min-w-0">
                                <FilterTabs
                                    tabs={tabs}
                                    activeTab={store.activeTabStatus}
                                    onTabChange={(status) => store.changeActiveTabStatus(status)}
                                />
                            </div>
                        </div>

                        <div className="ml-4 w-full max-w-[300px] hidden text-xs md:block">
                            <SearchInput
                                placeholder={t("filters.patientListPageSearchPlaceholder", { ns: apptMgmtNamespace })}
                                value={store.searchQuery}
                                onTextChanged={(query) => store.changeSearchQuery(query)}
                            />
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
