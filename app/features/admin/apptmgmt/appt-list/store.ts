import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import type { QueryApptsReq } from "@/domain/appt/models/query-appt-models";
import { queryAppts } from "@/domain/appt/services/apptmgmt-service";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from '@/features/shared/utils/debounce';
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//region Context and Hooks
export const ApptListContext = createContext<ApptListStore | null>(null);

export function useApptListStore() {
    const context = useContext(ApptListContext);
    if (!context) {
        throw new Error("useApptListStore must be used within an ApptListContext.Provider");
    }
    return context;
}
//endregion

//region Types
export type ApptListStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
};
//endregion

//region Store
export class ApptListStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    // Search and Pagination
    searchQuery: string = "";
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    private debounceLoadAppts: () => void;

    // Filters
    apptStatusFilter: ApptStatus[] = [];
    apptStatusFilterValues: string[] = [];
    paymentStatusFilter: ApptPaymentStatus[] = [];
    paymentStatusFilterValues: string[] = [];
    dateRangeFilter: DateRange | null = null;
    patientFilter: PatientListItem | null = null;
    doctorFilter: StaffListItem | null = null;

    // List State
    apptsListState: DataState<PagedRes<ApptListItem>> = DataState.init();

    // Dialog States
    cancelDialogOpen: boolean = false;
    rescheduleDialogOpen: boolean = false;
    selectedApptId: string | null = null;

    constructor({ t, navigate, sessionStore }: ApptListStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.sessionStore = sessionStore;

        makeObservable(this, {
            // Search and Pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageNumber: action,
            changePageSize: action,

            // Filters
            apptStatusFilter: observable.shallow,
            apptStatusFilterValues: observable.shallow,
            paymentStatusFilter: observable.shallow,
            paymentStatusFilterValues: observable.shallow,
            dateRangeFilter: observable.ref,
            patientFilter: observable.ref,
            doctorFilter: observable.ref,
            hasSearchOrFilters: computed,

            // Batch Filter Updates
            updateFiltersWithoutLoad: action,
            applyFilters: action,

            // List State
            apptsListState: observable.ref,

            // Dialog States
            cancelDialogOpen: observable,
            rescheduleDialogOpen: observable,
            selectedApptId: observable,
            openCancelDialog: action,
            closeCancelDialog: action,
            openRescheduleDialog: action,
            closeRescheduleDialog: action,
        });
        this.debounceLoadAppts = debounce({ callback: () => this.loadAppts() });
    }

    mount() {
        if (this.apptsListState.isInit) {
            this.loadAppts();
        }
    }

    unmount() {
        // Cleanup logic if needed
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    //region Search and Pagination
    changeSearchQuery(searchQuery: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = searchQuery;
            this.debounceLoadAppts();
        }, true);
    }

    changePageNumber(pageNumber: number) {
        this.currentPage = pageNumber;
        this.loadAppts();
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }
    //endregion

    //region Filters
    //region Individual Filter Changes
    changeApptStatusFilter(statusValues: string[]) {
        this.resetPageAndLoad(() => {
            this.apptStatusFilterValues = statusValues;
            this.apptStatusFilter = statusValues.map(v => ApptStatus.requireFromValue(v));
        });
    }

    changePaymentStatusFilter(statusValues: string[]) {
        this.resetPageAndLoad(() => {
            this.paymentStatusFilterValues = statusValues;
            this.paymentStatusFilter = statusValues.map(v => ApptPaymentStatus.requireFromValue(v));
        });
    }

    changeDateRangeFilter(dateRange: DateRange | null) {
        this.resetPageAndLoad(() => { this.dateRangeFilter = dateRange; });
    }

    changePatientFilter(patient: PatientListItem | null) {
        this.resetPageAndLoad(() => { this.patientFilter = patient; });
    }

    changeDoctorFilter(doctor: StaffListItem | null) {
        this.resetPageAndLoad(() => { this.doctorFilter = doctor; });
    }
    //endregion

    //region Batch Filter Updates
    updateFiltersWithoutLoad(updates: {
        apptStatusFilterValues?: string[];
        paymentStatusFilterValues?: string[];
        dateRangeFilter?: DateRange | null;
    }) {
        if (updates.apptStatusFilterValues !== undefined) {
            this.apptStatusFilterValues = updates.apptStatusFilterValues;
            this.apptStatusFilter = updates.apptStatusFilterValues.map(v =>
                ApptStatus.requireFromValue(v)
            );
        }

        if (updates.paymentStatusFilterValues !== undefined) {
            this.paymentStatusFilterValues = updates.paymentStatusFilterValues;
            this.paymentStatusFilter = updates.paymentStatusFilterValues.map(v =>
                ApptPaymentStatus.requireFromValue(v)
            );
        }

        if (updates.dateRangeFilter !== undefined) {
            this.dateRangeFilter = updates.dateRangeFilter;
        }
    }

    applyFilters() {
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadAppts();
    }
    //endregion
    //endregion

    //region Data Loading
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceLoadAppts();
        } else {
            this.loadAppts();
        }
    }

    get apptListStateValue() {
        return this.apptsListState.value!;
    }

    get hasSearchOrFilters() {
        if (this.searchQuery) return true;
        if (this.apptStatusFilter.length > 0) return true;
        if (this.paymentStatusFilter.length > 0) return true;
        if (this.dateRangeFilter) return true;
        if (this.patientFilter) return true;
        if (this.doctorFilter) return true;
        return false;
    }

    async loadAppts() {
        try {
            runInAction(() => {
                this.apptsListState = DataState.loading();
            });
            const req: QueryApptsReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                doctorId: this.doctorFilter?.staffId,
                patientId: this.patientFilter?.patientId,
                statuses: this.apptStatusFilterValues,
                paymentStatuses: this.paymentStatusFilterValues,
            };
            if (this.dateRangeFilter) {
                req.slotStartsAt = this.dateRangeFilter.startDate;
                req.slotEndsAt = this.dateRangeFilter.endDate;
            }
            const apptListRes = (await queryAppts(req)).getOrThrow();
            runInAction(() => {
                this.apptsListState = DataState.data(apptListRes);
            });
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Dialog Management
    openCancelDialog(apptId: string) {
        runInAction(() => {
            this.selectedApptId = apptId;
            this.cancelDialogOpen = true;
        });
    }

    closeCancelDialog() {
        runInAction(() => {
            this.cancelDialogOpen = false;
            this.selectedApptId = null;
        });
    }

    openRescheduleDialog(apptId: string) {
        runInAction(() => {
            this.selectedApptId = apptId;
            this.rescheduleDialogOpen = true;
        });
    }

    closeRescheduleDialog() {
        runInAction(() => {
            this.rescheduleDialogOpen = false;
            this.selectedApptId = null;
        });
    }

    onAppointmentCancelled() {
        this.closeCancelDialog();
        this.loadAppts();
    }

    onAppointmentRescheduled() {
        this.closeRescheduleDialog();
        this.loadAppts();
    }
    //endregion

    //region Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(buildRouteUrl(adminAppointmentDetailsRoute, { pathParams: { apptId } }));
    }

    navigateToUploadReport(apptId: string) {
        this.navigate(buildRouteUrl("/admin/patient-report-upload/:id", { pathParams: { id: apptId } }));
    }
    //endregion
}
//endregion