import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPatientListTabStatus, type ApptStatusCounts } from "@/domain/appt/models/query-appt-models";
import type { ApptListResponse } from "@/domain/patients/appointments/models/appointszod";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { PatientAppointmentDetailsRoute, PatientUploadReportsRoute, patientAppointmentDetailsRoute } from "@/features/shared/routes/patient-routes";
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

  // Tabs
  activeTabStatus: ApptPatientListTabStatus = ApptPatientListTabStatus.ALL;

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
      
      // Tabs
      activeTabStatus: observable,
      changeActiveTabStatus: action,
      statusCounts: computed,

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
    this.activeTabStatus = ApptPatientListTabStatus.ALL;
    this.applyFilters();
  }
  //endregion

  //region Tabs
  changeActiveTabStatus(status: ApptPatientListTabStatus) {
    this.activeTabStatus = status;
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadAppointments();
  }

  /**
   * Gets the status counts - Mocked for now as response doesn't have it
   */
  get statusCounts(): ApptStatusCounts {
    return {
        paymentPending: 0,
        reservationExpired: 0,
        confirmed: 0,
        cancelled: 0,
        completed: 0,
    };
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
    if (this.activeTabStatus !== ApptPatientListTabStatus.ALL) return true;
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

      // Map Tabs to Filters
      let tabStatuses: string[] = [];
      let tabPaymentStatuses: string[] = [];

      if (this.activeTabStatus !== ApptPatientListTabStatus.ALL) {
        switch (this.activeTabStatus) {
            case ApptPatientListTabStatus.TENTATIVE:
                tabPaymentStatuses = [ApptPaymentStatus.PENDING.value];
                break;
            case ApptPatientListTabStatus.CONFIRMED:
                tabStatuses = [ApptStatus.CONFIRMED.value];
                break;
            case ApptPatientListTabStatus.COMPLETED:
                tabStatuses = [ApptStatus.COMPLETED.value];
                break;
            case ApptPatientListTabStatus.CANCELLED:
                tabStatuses = [ApptStatus.CANCELLED.value];
                break;
        }
      }

      // Merge with manual filters if any (Tabs take precedence if active? Or merge?)
      // Let's assume tabs override or merge. For now, if tab is active, use tab filters.
      // If manual filters are used, they are added.
      // Actually, standard is to use one source of truth.
      // If we use tabs, we ignore manual status filters for now to avoid conflict, Or we merge them.
      
      const finalStatuses = [...this.apptStatusFilterValues, ...tabStatuses];
      const finalPaymentStatuses = [...this.paymentStatusFilterValues, ...tabPaymentStatuses];

      if (finalStatuses.length) body.statuses = finalStatuses;
      if (finalPaymentStatuses.length) body.paymentStatuses = finalPaymentStatuses;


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
    this.navigate(replaceRouteParams(patientAppointmentDetailsRoute, { apptId }));
  }

  navigateToPatientUploadReportsRoute(apptId: string) {
    this.navigate(replaceRouteParams(PatientUploadReportsRoute, { id: apptId }));
  }
  //endregion
}
//endregion