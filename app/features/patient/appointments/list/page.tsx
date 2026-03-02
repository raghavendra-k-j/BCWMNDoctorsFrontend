import { useSessionStore } from "@/features/session/context";
import { ApptPatientListTabStatus } from "@/domain/appt/models/query-appt-models";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { FilterTabs, type FilterTabOption } from "@/features/common/apptmgmt/appt-list/filter-tabs";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTableFooter, DateRangeSortValue } from "@/features/shared/components/datatable";
import { PatientPageContainer } from "@/features/shared/components/patient-containers/page-container";
import { PatientPageAppBar, PatientAppBarLeading, PatientAppBarTitle } from "@/features/shared/components/patient-containers/page-appbar";
import { ApptDerivedStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { apptMgmtNamespace, patientNamespace } from "@/i18n/namespaces";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Calendar, SlidersHorizontal, ChevronRight } from "lucide-react";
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

                    {/* Mobile card list — hidden on sm and above */}
                    <div className="sm:hidden flex-1 overflow-y-auto">
                        <MobileApptList store={store} onViewAppt={(id) => store.navigateToAppointmentDetails(id)} />
                    </div>

                    {/* Desktop table — hidden below sm */}
                    <div className="hidden sm:flex flex-col flex-1 overflow-hidden">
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
                            )}
                        </Observer>
                    </div>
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

// ─── Mobile Card List ────────────────────────────────────────────────────────

function MobileApptList({
    store,
    onViewAppt,
}: {
    store: ApptListStore;
    onViewAppt: (id: string) => void;
}) {
    return (
        <Observer>
            {() => {
                if (store.apptsListState.isLoading) {
                    return (
                        <div className="p-4 space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 animate-pulse">
                                    <div className="flex gap-3 items-center mb-3">
                                        <div className="size-10 rounded-full bg-gray-200 shrink-0" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-32" />
                                            <div className="h-3 bg-gray-100 rounded w-20" />
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-100 my-3" />
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1.5">
                                            <div className="h-3.5 bg-gray-200 rounded w-24" />
                                            <div className="h-3 bg-gray-100 rounded w-36" />
                                        </div>
                                        <div className="h-6 bg-gray-200 rounded-full w-20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    );
                }

                if (store.apptsListState.isError) {
                    return (
                        <div className="flex flex-col items-center justify-center h-48 gap-3 p-6 text-center">
                            <p className="text-sm text-destructive font-medium">Failed to load appointments</p>
                            <button
                                onClick={() => store.loadAppts()}
                                className="text-sm text-primary underline"
                            >
                                Try again
                            </button>
                        </div>
                    );
                }

                if (store.apptsListState.isLoaded) {
                    const appts = store.apptsListState.value.content;

                    if (!appts.length) {
                        return (
                            <div className="flex flex-col items-center justify-center h-48 gap-2 text-secondary">
                                <Calendar className="size-8 text-gray-300" />
                                <p className="text-sm">No appointments found</p>
                            </div>
                        );
                    }

                    return (
                        <div className="p-4 space-y-3 pb-6">
                            {appts.map((appt) => (
                                <ApptMobileCard
                                    key={appt.apptId}
                                    appt={appt}
                                    onViewAppt={onViewAppt}
                                />
                            ))}
                            <DataTableFooter
                                currentPage={store.currentPage}
                                pageSize={store.pageSize}
                                totalItems={store.apptListStateValue.totalElements}
                                onPageChange={(page) => store.changePageNumber(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        </div>
                    );
                }

                return null;
            }}
        </Observer>
    );
}

function ApptMobileCard({
    appt,
    onViewAppt,
}: {
    appt: ApptListItem;
    onViewAppt: (id: string) => void;
}) {
    const doctorFullName = formatFullName(appt.doctorFirstName, appt.doctorLastName, appt.doctorSalutation);

    return (
        <div
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden active:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => onViewAppt(appt.apptId)}
        >
            <div className="p-4">
                {/* Doctor row */}
                <div className="flex items-center gap-3">
                    <Avatar
                        id={appt.doctorId}
                        name={appt.doctorFirstName}
                        imageUrl={serverFileUrlSafe(appt.doctorProfilePictureUrl)}
                    />
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-default truncate">{doctorFullName}</p>
                        {appt.doctorSpeciality && (
                            <p className="text-xs text-secondary truncate">{appt.doctorSpeciality}</p>
                        )}
                    </div>
                    <ChevronRight className="size-4 text-gray-400 shrink-0" />
                </div>

                <div className="border-t border-gray-100 my-3" />

                {/* Date / Time / Status row */}
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-medium text-default">{formatDate(appt.slotStartsAt)}</p>
                        <p className="text-xs text-secondary mt-0.5">
                            {formatTime(appt.slotStartsAt)} – {formatTime(appt.slotEndsAt)}
                        </p>
                    </div>
                    <ApptDerivedStatusBadge status={appt.derivedStatus} />
                </div>
            </div>
        </div>
    );
}
