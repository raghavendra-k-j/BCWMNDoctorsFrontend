import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { canViewPatientMedicalRecords } from "@/features/shared/permissions";
import { canCancelAppt, canCreateAppt, canManageExpiredAppt, canRescheduleAppt, canViewAppt } from "@/features/shared/permissions/appt-permissions";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Calendar, Clock, SlidersHorizontal } from "lucide-react";
import { runInAction } from "mobx";
import { Observer } from 'mobx-react-lite';
import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { formatFullName } from "@/core/utils/name";
import { ApptStaffListTabStatus } from "@/domain/appt/models/query-appt-models";
import { DateFilterTabs } from "@/features/common/apptmgmt/appt-list/date-filter-tabs";
import { ExpiredApptReminderModal } from "@/features/common/apptmgmt/appt-list/expired-appt-reminder-modal";
import { FilterTabs, type FilterTabOption } from "@/features/common/apptmgmt/appt-list/filter-tabs";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";

import { PERSON_SELECTOR_MAX_LENGTH } from "@/domain/appt/const/appt-const";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { PersonSelector } from "@/features/common/appointment-filter/person-selector";
import { loadDoctors } from "@/features/common/appointment-filter/store";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { TooltipView } from "@/ui/components/tooltip";
import { ApptListTable } from "../../../common/apptmgmt/appt-list/appt-list-table";
import { ApptAdvancedFilterDrawer } from "./filter";
import { ApptListContext, ApptListStore, useApptListStore } from "./store";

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
                <PageForbidden />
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
                                    showViewReports={canViewPatientMedicalRecords(sessionRole)}
                                    canManageExpiredAppt={canManageExpiredAppt(sessionRole)}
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
                                    onCancelAppt={(id) => store.setApptCancelDialogOpen(id)}
                                    onRescheduleAppt={(id) => store.setApptRescheduleDialogOpen(id)}
                                    onUploadReports={(id) => store.navigateToUploadReport(id)}

                                    currentPage={() => store.currentPage}
                                    pageSize={() => store.pageSize}
                                    totalItems={() => store.apptListStateValue.totalElements}
                                    onPageChange={(page: number) => store.changePageNumber(page)}
                                    onPageSizeChange={(size: number) => store.changePageSize(size)}

                                    patientNameSort={store.displayedPatientNameSort}
                                    doctorNameSort={store.displayedDoctorNameSort}
                                    apptDateSort={store.displayedApptDateSort}
                                    createdDateSort={store.displayedCreatedDateSort}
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

                <Observer>
                    {() => (
                        <ExpiredApptReminderModal
                            open={store.expiredReminderOpen}
                            count={store.expiredReminderStatus?.count ?? 0}
                            onLater={() => store.dismissExpiredReminder()}
                            onViewExpired={() => store.viewExpiredAppointmentsFromReminder()}
                        />
                    )}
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


                            {!isDoctor && (
                                <div className="min-w-[220px] max-w-[400px] flex-1 overflow-hidden">
                                    <PersonSelector<StaffListItem>
                                        title={t("filters.selectDoctors", { ns: apptMgmtNamespace })}
                                        placeholder={t("filters.searchDoctorsPlaceholder", { ns: apptMgmtNamespace })}
                                        className="!text-sm"
                                        loadOptions={useCallback((query) =>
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

            <AdminActionsGroup className="flex-none justify-end gap-2 items-center">
                <Observer>
                    {() => (
                        <>
                            <ApptNotificationTray
                                expiredCount={store.expiredApptCount}
                                onViewExpired={() => store.viewExpiredAppointmentsFromReminder()}
                                expiredLabel={t("apptsList.expiredNotificationLabel", { count: store.expiredApptCount, ns: apptMgmtNamespace })}
                            />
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
                        </>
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
    const { t } = store;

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
                    { label: t("filters.statusTabs.all", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.ALL },
                    { label: t("filters.statusTabs.pendingPayment", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.PENDING_PAYMENT },
                    { label: t("filters.statusTabs.confirmed", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.CONFIRMED },
                    { label: t("filters.statusTabs.completed", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.COMPLETED },
                    { label: t("filters.statusTabs.cancelled", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.CANCELLED },
                    { label: t("filters.statusTabs.expired", { ns: apptMgmtNamespace }), value: ApptStaffListTabStatus.EXPIRED },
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
                                placeholder={
                                    store.actor.sessionRole.type.isDoctor
                                        ? t("filters.adminListPageSearchPlaceholderDoctor", { ns: apptMgmtNamespace })
                                        : t("filters.adminListPageSearchPlaceholder", { ns: apptMgmtNamespace })
                                }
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

interface ApptNotificationTrayProps {
    expiredCount: number;
    onViewExpired: () => void;
    expiredLabel: string;
}

function ApptNotificationTray({ expiredCount, onViewExpired, expiredLabel }: ApptNotificationTrayProps) {
    if (expiredCount <= 0) return null;

    return (
        <TooltipView
            trigger={
                <button
                    type="button"
                    onClick={onViewExpired}
                    aria-label={expiredLabel}
                    className="relative cursor-pointer flex items-center justify-center size-9 rounded-md border border-warning-200 bg-warning-50 text-warning-600 hover:bg-warning-100 hover:border-warning-300 hover:text-warning-700 transition-all duration-150 shadow-sm"
                >
                    <Clock className="size-4" />
                    <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center text-xs-m font-bold leading-none bg-error-500 text-white rounded-full min-w-4 h-4 px-0.5 shadow-sm ring-1 ring-white">
                        {expiredCount > 99 ? "99+" : expiredCount}
                    </span>
                </button>
            }
            content={`${expiredCount} expired appointment${expiredCount !== 1 ? "s" : ""} need${expiredCount !== 1 ? "" : "s"} attention`}
            contentProps={{ side: "bottom", variant: "dark", sideOffset: 6 }}
        />
    );
}
