import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { PatientAppointmentDetailsRoute, PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//region Context and Hooks
export const PatientApptsContext = createContext<PatientApptsStore | null>(null);

export function usePatientApptsStore() {
    const context = useContext(PatientApptsContext);
    if (!context) {
        throw new Error("usePatientApptsStore must be used within a PatientApptsContext.Provider");
    }
    return context;
}
//endregion

//region Types
export type PatientApptsStoreProps = {
    t: TFunction;
    navigate: NavigateFunction;
    patientId: string;
};
//endregion

//region Store
export class PatientApptsStore {
    t: TFunction;
    navigate: NavigateFunction;
    patientId: string;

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

    // Data State
    appointments: ApptListItem[] = [];
    apptsListState: DataState<ApptListItem[]> = DataState.init();

    constructor({ t, navigate, patientId }: PatientApptsStoreProps) {
        this.t = t;
        this.navigate = navigate;
        this.patientId = patientId;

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
            hasSearchOrFilters: computed,

            // Data State
            appointments: observable.shallow,
            apptsListState: observable.ref,
            filteredAppointments: computed,
            currentAppointments: computed,

            // Methods
            loadAppointments: action,
            changeApptStatusFilter: action,
            changePaymentStatusFilter: action,
            changeDateRangeFilter: action,
            navigateToAppointmentDetails: action,
            navigateToPatientUploadReportsRoute: action,
        });
        this.debounceLoadAppts = debounce({ callback: () => this.loadAppointments() });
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
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => { this.pageSize = pageSize; });
    }
    //endregion

    //region Filters Actions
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
    //endregion

    //region Load Appointments and Utility
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        callback();
        this.currentPage = DEFAULT_PAGE_NUMBER;
        if (useDebounce) {
            this.debounceLoadAppts();
        } else {
            this.loadAppointments();
        }
    }

    get hasSearchOrFilters() {
        if (this.searchQuery) return true;
        if (this.apptStatusFilter.length > 0) return true;
        if (this.paymentStatusFilter.length > 0) return true;
        if (this.dateRangeFilter) return true;
        return false;
    }

    get filteredAppointments() {
        return this.appointments.filter((a) => {
            const apptDate = a.slotStartsAt;

            const searchMatch =
                !this.searchQuery ||
                a.doctorFirstName.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                a.doctorLastName.toLowerCase().includes(this.searchQuery.toLowerCase());

            const statusMatch =
                this.apptStatusFilter.length === 0 ||
                this.apptStatusFilter.some(s => s.value === a.status.value);

            const paymentMatch =
                this.paymentStatusFilter.length === 0 ||
                this.paymentStatusFilter.some(p => p.value === a.paymentStatus.value);

            let dateMatch = true;
            if (this.dateRangeFilter?.startDate) {
                dateMatch = dateMatch && apptDate >= this.dateRangeFilter.startDate;
            }
            if (this.dateRangeFilter?.endDate) {
                const end = new Date(this.dateRangeFilter.endDate);
                end.setHours(23, 59, 59, 999);
                dateMatch = dateMatch && apptDate <= end;
            }

            return searchMatch && statusMatch && paymentMatch && dateMatch;
        });
    }

    get currentAppointments() {
        const start = (this.currentPage - 1) * this.pageSize;
        return this.filteredAppointments.slice(start, start + this.pageSize);
    }

    async loadAppointments() {
        runInAction(() => {
            this.apptsListState = DataState.loading();
        });

        try {
            const res = await getAppointmentById(this.patientId);

            runInAction(() => {
                if (res.isData()) {
                    const appointments = res.getData();
                    this.appointments = appointments;
                    this.currentPage = DEFAULT_PAGE_NUMBER;
                    this.apptsListState = DataState.data(appointments);
                } else {
                    this.apptsListState = DataState.error(res.getError());
                }
            });
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.apptsListState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Navigation
    navigateToAppointmentDetails(apptId: string) {
        this.navigate(replaceRouteParams(PatientAppointmentDetailsRoute, { apptId: apptId }));
    }

    navigateToPatientUploadReportsRoute(apptId: string) {
        this.navigate(replaceRouteParams(PatientUploadReportsRoute, { id: apptId }));
    }
    //endregion
}
//endregion
