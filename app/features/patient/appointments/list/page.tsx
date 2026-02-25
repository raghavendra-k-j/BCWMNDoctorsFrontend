import { useSessionStore } from "@/features/session/context";
import { ApptPatientListTabStatus } from "@/domain/appt/models/query-appt-models";
import { FilterTabs, type FilterTabOption } from "@/features/common/apptmgmt/appt-list/filter-tabs";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DateRangeSortValue } from "@/features/shared/components/datatable";
import { PatientPageContainer } from "@/features/shared/components/patient-containers/page-container";
import { PatientPageAppBar, PatientAppBarLeading, PatientAppBarTitle } from "@/features/shared/components/patient-containers/page-appbar";
import { apptMgmtNamespace, patientNamespace } from "@/i18n/namespaces";
import { Calendar, SlidersHorizontal } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ApptListTable } from "../../../common/apptmgmt/appt-list/appt-list-table";
import { ApptListContext, ApptListStore, useApptListStore } from "./store";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { ApptAdvancedFilterDrawer } from "./filters";
import { DateFilterTabs } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors } from "@/features/common/appointment-filter/store";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import { validatePersonSelectorLength } from "@/domain/validation/date-filter-validations";
import { toast } from "sonner";
import { runInAction } from "mobx";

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
                <DataTableContainer>
                    <ApptFiltersBar />
                    <Observer>
                        {() => {
                            return (
                                <ApptListTable
                                    t={t}
                                    showPatientColumn={false}
                                    showDoctorColumn={true}
                                    showViewAppt={true}
                                    showCancelAppt={false}
                                    showRescheduleAppt={false}
                                    showViewReports={true}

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
                                    doctorNameSort={store.doctorNameSort}
                                    onSortChange={(field, direction) => store.changeSort(field as 'doctorName', direction)}

                                    apptDateRange={store.apptDateRange !== null || store.apptDateSort !== DateRangeSortValue.NONE
                                        ? { dateRange: store.apptDateRange, sort: store.apptDateSort }
                                        : null}
                                    onApptDateFilterChange={(result) => store.changeDateFilter('apptDate', result)}

                                    createdDateRange={store.createdDateRange !== null || store.createdDateSort !== DateRangeSortValue.NONE
                                        ? { dateRange: store.createdDateRange, sort: store.createdDateSort }
                                        : null}
                                    onCreatedDateFilterChange={(result) => store.changeDateFilter('created', result)}

                                    paymentStatusFilter={store.apptDerivedPaymentStatuses.length > 0 ? store.apptDerivedPaymentStatuses : undefined}
                                    onPaymentStatusFilterChange={(statuses) => store.changePaymentStatusFilter(statuses)}

                                    medicalRecordsStatusFilter={store.medicalRecordsStatuses.length > 0 ? store.medicalRecordsStatuses : undefined}
                                    onMedicalRecordsStatusFilterChange={(statuses) => store.changeMedicalRecordsStatusFilter(statuses)}
                                />
                            );
                        }}
                    </Observer>
                </DataTableContainer>
                <ApptAdvancedFilterDrawer />
            </PatientPageContainer>
        </ApptListContext.Provider>
    );
}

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
            <div className="flex-1 hidden md:flex justify-center items-center gap-2">
                <Observer>
                    {() => (
                        <>
                            <DateFilterTabs
                                activeTab={store.selectedDateFilter}
                                onTabChange={(type) =>
                                    store.changeSelectedDateFilter(type)
                                }
                            />

                            <div className="h-8 w-px bg-default" />

                            <div className="relative min-w-[200px]">
                                <PersonSelector<StaffListItem>
                                    title="Select Doctors"
                                    placeholder="Search doctors..."
                                    loadOptions={(query) =>
                                        loadDoctors(
                                            store.doctorPageNumber,
                                            store.doctorPageSize,
                                            query
                                        ).then((res) => {
                                            store.setDoctorTotalItems(res.totalElements);
                                            return res.content;
                                        })
                                    }
                                    selectedIds={store.doctorIdFilters}
                                    onSelectionChange={(ids) => {
                                        runInAction(() => {
                                            store.doctorFilterError =
                                                validatePersonSelectorLength(
                                                    ids,
                                                    PERSON_SELECTOR_MAX_LENGTH
                                                );
                                        });

                                        if (store.doctorFilterError) {
                                            toast.error(store.doctorFilterError);
                                        } else {
                                            store.changeDoctorFilter(ids);
                                        }
                                    }}
                                    getKey={(d) => d.staffId}
                                    getLabel={(d) =>
                                        `Dr. ${d.firstName} ${d.lastName || ""}`
                                    }
                                    displayMode={
                                        store.doctorIdFilters.length > 0
                                            ? "count"
                                            : "list"
                                    }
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

                                {store.doctorFilterError && (
                                    <div className="absolute top-full left-0 mt-1">
                                        <p className="text-[11px] text-destructive whitespace-nowrap bg-white px-2 py-0.5 rounded shadow-sm border border-destructive/20">
                                            {store.doctorFilterError}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </Observer>
            </div>

            {/* Actions section (visible on all screen sizes) */}
            <div className="flex items-center gap-2">
                <Observer>
                    {() => (
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 h-9"
                            onClick={() =>
                                store.setAdvancedFilterDrawerOpen(true)
                            }
                        >
                            <SlidersHorizontal className="size-4" />
                            <span className="hidden sm:inline">
                                Advance Filter
                            </span>

                            {store.filterCount > 0 && (
                                <Badge
                                    variant="secondary"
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
function ApptFiltersBar() {
    const store = useApptListStore();

    const getCountForStatus = (status: ApptPatientListTabStatus): number => {
        const counts = store.statusCounts;
        switch (status) {
            case ApptPatientListTabStatus.ALL:
                return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired;
            case ApptPatientListTabStatus.PENDING_PAYMENT:
                return counts.paymentPending;
            case ApptPatientListTabStatus.CONFIRMED:
                return counts.confirmed;
            case ApptPatientListTabStatus.COMPLETED:
                return counts.completed;
            case ApptPatientListTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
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
                    { label: "All", value: ApptPatientListTabStatus.ALL },
                    { label: "Pending Payment", value: ApptPatientListTabStatus.PENDING_PAYMENT },
                    { label: "Confirmed", value: ApptPatientListTabStatus.CONFIRMED },
                    { label: "Completed", value: ApptPatientListTabStatus.COMPLETED },
                    { label: "Cancelled", value: ApptPatientListTabStatus.CANCELLED },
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

                        <div className="ml-4 w-full max-w-[300px] hidden sm:block">
                            <SearchInput
                                placeholder="Search By Appointment Id..."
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
