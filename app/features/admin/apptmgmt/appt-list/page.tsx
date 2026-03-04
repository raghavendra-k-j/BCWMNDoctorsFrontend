import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
// removed
import { AdminPageForbidden } from '@/features/shared/components/states/admin-page-forbidden';
import { canViewPatientReport } from "@/features/shared/permissions";
import { canCancelAppt, canCreateAppt, canRescheduleAppt, canViewAppt } from "@/features/shared/permissions/appt-permissions";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Calendar, SlidersHorizontal } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ApptStaffListTabStatus } from "@/domain/appt/models/query-appt-models";
import { FilterTabs, type FilterTabOption } from "@/features/common/apptmgmt/appt-list/filter-tabs";
import { DateFilterTabs } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";

import { ApptListTable } from "../../../common/apptmgmt/appt-list/appt-list-table";
import { ApptListContext, ApptListStore, useApptListStore } from "./store";
import { ApptAdvancedFilterDrawer } from "./filter";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors } from "@/features/common/appointment-filter/store";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import { validatePersonSelectorLength } from "@/domain/validation/date-filter-validations";
import { toast } from "sonner";
import { runInAction } from "mobx";

export default function ApptListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const store = useMemo(() => new ApptListStore({ t, navigate, sessionStore }), [t, navigate, sessionStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    if (!canViewAppt(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    const sessionRole = sessionStore.adminUser.sessionRole;

    return (
        <ApptListContext.Provider value={store}>
            <AdminMain scrollable={false}>
                <ApptPageHeader />
                <DataTableContainer>
                    <ApptFiltersBar />
                    <Observer>
                        {() => {
                            return (
                                <ApptListTable
                                    t={t}
                                    showPatientColumn={true}
                                    showDoctorColumn={!sessionRole.type.isDoctor}
                                    showViewAppt={canViewAppt(sessionRole)}
                                    showCancelAppt={canCancelAppt(sessionRole)}
                                    showRescheduleAppt={canRescheduleAppt(sessionRole)}
                                    showViewReports={canViewPatientReport(sessionRole)}

                                    isInit={() => store.apptsListState.isInit}
                                    isLoading={() => store.apptsListState.isLoading}
                                    isError={() => store.apptsListState.isError}
                                    isLoaded={() => store.apptsListState.isLoaded}
                                    getError={() => store.apptsListState.error}
                                    getData={() => store.apptsListState.value.content}

                                    hasSearchOrFilters={() => store.hasSearchOrFilters}

                                    onRetry={() => store.loadAppts()}
                                    onViewAppt={(id) => store.navigateToAppointmentDetails(id)}
                                    onCancelAppt={(id) => store.setApptCancelDialogOpen(id)}
                                    onRescheduleAppt={(id) => store.setApptRescheduleDialogOpen(id)}
                                    onUploadReports={(id) => store.navigateToUploadReport(id)}

                                    currentPage={() => store.currentPage}
                                    pageSize={() => store.pageSize}
                                    totalItems={() => store.apptListStateValue.totalElements}
                                    onPageChange={(page: number) => store.changePageNumber(page)}
                                    onPageSizeChange={(size: number) => store.changePageSize(size)}

                                    patientNameSort={store.patientNameSort}
                                    doctorNameSort={store.doctorNameSort}
                                    apptDateSort={store.apptDateSort}
                                    createdDateSort={store.createdDateSort}
                                    onSortChange={(field, direction) => store.changeSort(field, direction)}
                                />
                            );
                        }}
                    </Observer>
                </DataTableContainer>

                {/* Cancel Dialog */}
                <Observer>
                    {() => store.cancelDialogOpen && store.selectedApptId ? (
                        <CancelAppointmentDialog
                            appointmentId={store.selectedApptId}
                            onAppointmentCancelled={() => store.onAppointmentCancelled()}
                            onClose={() => store.setApptCancelDialogOpen(null)}
                        />
                    ) : null}
                </Observer>

                {/* Reschedule Dialog */}
                <Observer>
                    {() => store.rescheduleDialogOpen && store.selectedApptId ? (
                        <RescheduleAppointmentModel
                            apptId={store.selectedApptId}
                            onApptRescheduled={() => store.onAppointmentRescheduled()}
                            onClose={() => store.setApptRescheduleDialogOpen(null)}
                        />
                    ) : null}
                </Observer>

                <ApptAdvancedFilterDrawer />

            </AdminMain>
        </ApptListContext.Provider>
    );
}

function ApptPageHeader() {
    const store = useApptListStore();
    const { t } = store;
    const isDoctor = store.actor.sessionRole.type.isDoctor;
    const titleKey = isDoctor
        ? "apptsList.myApptsPageTitle"
        : "apptsList.allApptsPageTitle";

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t(titleKey, { ns: apptMgmtNamespace })}
                    icon={Calendar}
                />
            </AdminTitleGroup>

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

                            {!isDoctor && (
                                <div className="min-w-[200px]">
                                    <PersonSelector<StaffListItem>
                                        title="Select Doctors"
                                        placeholder="Search doctors..."
                                        loadOptions={(query) =>
                                            loadDoctors(
                                                store.doctorPageNumber,
                                                store.doctorPageSize,
                                                query
                                            ).then((res) => {
                                                store.setDoctorTotalItems(
                                                    res.totalElements
                                                );
                                                return res.content;
                                            })
                                        }
                                        selectedIds={store.doctorIdFilters}
                                        labelCache={store.labelCache}
                                        onLabelsLoaded={(labels) =>
                                            store.updateLabels(labels)
                                        }
                                        onSelectionChange={(ids) => {
                                            const limitedIds = ids.slice(0, PERSON_SELECTOR_MAX_LENGTH);
                                            runInAction(() => {
                                                store.doctorFilterError =
                                                    validatePersonSelectorLength(
                                                        ids,
                                                        PERSON_SELECTOR_MAX_LENGTH
                                                    );
                                            });

                                            if (store.doctorFilterError || (ids.length > PERSON_SELECTOR_MAX_LENGTH)) {
                                                if (store.doctorFilterError) {
                                                    toast.error(
                                                        store.doctorFilterError
                                                    );
                                                }
                                                store.changeDoctorFilter(limitedIds);
                                            } else {
                                                store.changeDoctorFilter(ids);
                                            }
                                        }}
                                        getKey={(d) => d.staffId}
                                        getLabel={(d) =>
                                            `Dr. ${d.firstName} ${d.lastName || ""} (${d.staffId})`
                                        }
                                        displayMode={
                                            store.doctorIdFilters.length > 0
                                                ? "count"
                                                : "list"
                                        }
                                        pagination={{
                                            currentPage:
                                                store.doctorPageNumber,
                                            pageSize: store.doctorPageSize,
                                            totalItems:
                                                store.doctorTotalItems,
                                            onPageChange: (page) =>
                                                store.changeDoctorPageNumber(
                                                    page
                                                ),
                                            onPageSizeChange: (size) =>
                                                store.changeDoctorPageSize(
                                                    size
                                                ),
                                        }}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </Observer>
            </div>

            <AdminActionsGroup className="flex-1 justify-end gap-2 min-w-0 items-center">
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

                {canCreateAppt(store.actor.sessionRole) && (
                    <CreateButton
                        onClick={() =>
                            store.navigate(adminNewAppointmentRoute)
                        }
                        text={t("actions.newAppt", {
                            ns: apptMgmtNamespace,
                        })}
                    />
                )}
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}

function ApptFiltersBar() {
    const store = useApptListStore();

    const getCountForStatus = (status: ApptStaffListTabStatus): number => {
        const counts = store.statusCounts;
        switch (status) {
            case ApptStaffListTabStatus.ALL:
                return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired + counts.expired;
            case ApptStaffListTabStatus.PENDING_PAYMENT:
                return counts.paymentPending;
            case ApptStaffListTabStatus.CONFIRMED:
                return counts.confirmed;
            case ApptStaffListTabStatus.COMPLETED:
                return counts.completed;
            case ApptStaffListTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
            case ApptStaffListTabStatus.EXPIRED:
                return counts.expired;
            default:
                return 0;
        }
    };

    const getTabStyle = (status: ApptStaffListTabStatus) => {
        const baseActive = "bg-white shadow-sm ring-1 ring-black/5 font-bold";
        let activeText = "";
        let activeBadge = "";

        switch (status) {
            case ApptStaffListTabStatus.PENDING_PAYMENT:
                activeText = "text-amber-700";
                activeBadge = "bg-amber-100 text-amber-800";
                break;
            case ApptStaffListTabStatus.CONFIRMED:
                activeText = "text-blue-700";
                activeBadge = "bg-blue-100 text-blue-800";
                break;
            case ApptStaffListTabStatus.COMPLETED:
                activeText = "text-emerald-700";
                activeBadge = "bg-emerald-100 text-emerald-800";
                break;
            case ApptStaffListTabStatus.CANCELLED:
                activeText = "text-red-700";
                activeBadge = "bg-red-100 text-red-800";
                break;
            case ApptStaffListTabStatus.EXPIRED:
                activeText = "text-gray-700";
                activeBadge = "bg-gray-100 text-gray-800";
                break;
            case ApptStaffListTabStatus.ALL:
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
                const tabs: FilterTabOption<ApptStaffListTabStatus>[] = [
                    { label: "All", value: ApptStaffListTabStatus.ALL },
                    { label: "Pending Payment", value: ApptStaffListTabStatus.PENDING_PAYMENT },
                    { label: "Confirmed", value: ApptStaffListTabStatus.CONFIRMED },
                    { label: "Completed", value: ApptStaffListTabStatus.COMPLETED },
                    { label: "Cancelled", value: ApptStaffListTabStatus.CANCELLED },
                    { label: "Expired", value: ApptStaffListTabStatus.EXPIRED },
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
                                placeholder="Appointment Id, Doctor Name, Patient name..."
                                value={store.searchQuery}
                                onTextChanged={(query) => store.changeSearchQuery(query)}
                            />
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
