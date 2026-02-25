import { useSessionStore } from "@/features/session/context";
import { ApptPatientListTabStatus } from "@/domain/appt/models/query-appt-models";
import { ApptStatusTabs, type StatusTabOption } from "@/features/common/apptmgmt/appt-list/appt-status-tabs";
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
            trailing={
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 h-9"
                    onClick={() => store.setAdvancedFilterDrawerOpen(true)}
                >
                    <SlidersHorizontal className="size-4" />
                    <span className="hidden sm:inline">Advance Filter</span>
                    {store.filterCount > 0 && (
                        <Badge
                            variant="secondary"
                            className="px-1.5 py-0 h-5 min-w-[20px] justify-center"
                        >
                            {store.filterCount}
                        </Badge>
                    )}
                </Button>
            }
        />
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
                const tabs: StatusTabOption<ApptPatientListTabStatus>[] = [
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
                                <ApptStatusTabs
                                    tabs={tabs}
                                    activeTab={store.activeTabStatus}
                                    onTabChange={(status) => store.changeActiveTabStatus(status)}
                                />
                            </div>
                        </div>
                        {/* <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0 gap-2 h-9"
                            onClick={() => store.setAdvancedFilterDrawerOpen(true)}
                        >
                            <SlidersHorizontal className="size-4" />
                            <span className="hidden sm:inline">Advance Filter</span>
                            {store.filterCount > 0 && (
                                <Badge variant="secondary" className="px-1.5 py-0 h-5 min-w-[20px] justify-center">
                                    {store.filterCount}
                                </Badge>
                            )}
                        </Button> */}
                    </div>
                );
            }}
        </Observer>
    );
}
