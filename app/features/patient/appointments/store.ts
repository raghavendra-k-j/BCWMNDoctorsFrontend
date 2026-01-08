import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { ApptListItem, ApptListResponse } from "@/domain/patients/appointments/models/appointszod";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { PatientAppointmentDetailsRoute, PatientUploadReportsRoute,patientAppointmentDetailsRoute,patientAppointmentListRoute } from "@/features/shared/routes/patient-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//region Context and Hooks
export const AppointmentContext = createContext<AppointmentStore | null>(null);

export function useAppointmentStore() {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error("useAppointmentStore must be used within an AppointmentContext.Provider");
  }
  return context;
}
//endregion

//region Types
export type AppointmentStoreProps = {
  t: TFunction;
  navigate: NavigateFunction;
  patientId: string;
};
//endregion

//region Store
export class AppointmentStore {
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

  // List State
  apptsListState: DataState<ApptListResponse> = DataState.init();

  constructor({ t, navigate, patientId }: AppointmentStoreProps) {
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
      
      // New batch update methods
      updateFiltersWithoutLoad: action,
      applyFilters: action,

      // List State
      apptsListState: observable.ref,
      apptListStateValue: computed,
    });

    this.debounceLoadAppts = debounce({ callback: () => this.loadAppointments() });
  }

  //region Search and Pagination
  changeSearchQuery(searchQuery: string) {
    this.searchQuery = searchQuery;
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.debounceLoadAppts();
  }

  changePageNumber(pageNumber: number) {
    this.currentPage = pageNumber;
    this.loadAppointments();
  }

  changePageSize(pageSize: number) {
    this.pageSize = pageSize;
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadAppointments();
  }
  //endregion

  //region Batch Filter Updates
  updateFiltersWithoutLoad(updates: {
    searchQuery?: string;
    apptStatusFilterValues?: string[];
    paymentStatusFilterValues?: string[];
    dateRangeFilter?: DateRange | null;
  }) {
    if (updates.searchQuery !== undefined) {
      this.searchQuery = updates.searchQuery;
    }
    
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
    this.loadAppointments();
  }
  //endregion

  //region Old individual filter methods (deprecated but kept for compatibility)
  // Consider removing these or making them use the batch update
  changeApptStatusFilter(statusValues: string[]) {
    this.updateFiltersWithoutLoad({
      apptStatusFilterValues: statusValues
    });
    this.applyFilters();
  }

  changePaymentStatusFilter(statusValues: string[]) {
    this.updateFiltersWithoutLoad({
      paymentStatusFilterValues: statusValues
    });
    this.applyFilters();
  }

  changeDateRangeFilter(dateRange: DateRange | null) {
    this.updateFiltersWithoutLoad({
      dateRangeFilter: dateRange
    });
    this.applyFilters();
  }

  clearAllFilters() {
    this.updateFiltersWithoutLoad({
      searchQuery: "",
      apptStatusFilterValues: [],
      paymentStatusFilterValues: [],
      dateRangeFilter: null,
    });
    this.applyFilters();
  }
  //endregion

  get apptListStateValue() {
    return this.apptsListState.value!;
  }

  get hasSearchOrFilters() {
    if (this.searchQuery) return true;
    if (this.apptStatusFilter.length > 0) return true;
    if (this.paymentStatusFilter.length > 0) return true;
    if (this.dateRangeFilter) return true;
    return false;
  }

  async loadAppointments() {
    try {
      runInAction(() => {
        this.apptsListState = DataState.loading();
      });

      const body: any = {
        pageNumber: this.currentPage,
        pageSize: this.pageSize,
        patientId: this.patientId,
      };

      if (this.searchQuery) body.searchQuery = this.searchQuery;
      if (this.apptStatusFilterValues.length) body.statuses = this.apptStatusFilterValues;
      if (this.paymentStatusFilterValues.length) body.paymentStatuses = this.paymentStatusFilterValues;

      if (this.dateRangeFilter) {
        body.slotStartsAt = this.dateRangeFilter.startDate.toISOString();
        const endDate = new Date(this.dateRangeFilter.endDate);
        endDate.setHours(23, 59, 59, 999);
        body.slotEndsAt = endDate.toISOString();
      }

      const res = await getAppointmentById(body);

      runInAction(() => {
        if (res.isData()) {
          const data: ApptListResponse = res.getData();
          this.apptsListState = DataState.data(data);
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
    this.navigate(replaceRouteParams(patientAppointmentDetailsRoute, { appointmentId: apptId }));
  }

  navigateToPatientUploadReportsRoute(apptId: string) {
    this.navigate(replaceRouteParams(PatientUploadReportsRoute, { id: apptId }));
  }
  //endregion
}
//endregion