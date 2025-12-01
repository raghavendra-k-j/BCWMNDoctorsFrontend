import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { ApptListItem, ApptListResponse } from "@/domain/patients/appointments/models/appointszod";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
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
export const AppointmentContext = createContext<AppointmentStore | null>(null);

export function useAppointmentStore() {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error("useAppointmentStore must be used within an AppointmentContext.Provider");
  }
  return context;
}
//endregion

export type AppointmentStoreProps = {
  t: TFunction;
  navigate: NavigateFunction;
  patientId: string;
};

export class AppointmentStore {
  t: TFunction;
  navigate: NavigateFunction;
  patientId: string;

  searchQuery: string = "";
  currentPage: number = DEFAULT_PAGE_NUMBER;
  pageSize: number = DEFAULT_PAGE_SIZE;
  private debounceLoadAppts: () => void;

  apptStatusFilter: ApptStatus[] = [];
  apptStatusFilterValues: string[] = [];
  paymentStatusFilter: ApptPaymentStatus[] = [];
  paymentStatusFilterValues: string[] = [];
  dateRangeFilter: DateRange | null = null;

  apptsListState: DataState<ApptListResponse> = DataState.init();

  constructor({ t, navigate, patientId }: AppointmentStoreProps) {
    this.t = t;
    this.navigate = navigate;
    this.patientId = patientId;

    makeObservable(this, {
      searchQuery: observable,
      currentPage: observable,
      pageSize: observable,
      changeSearchQuery: action,
      changePageNumber: action,
      changePageSize: action,

      apptStatusFilter: observable.shallow,
      apptStatusFilterValues: observable.shallow,
      paymentStatusFilter: observable.shallow,
      paymentStatusFilterValues: observable.shallow,
      dateRangeFilter: observable.ref,
      hasSearchOrFilters: computed,

      apptsListState: observable.ref,
      apptListStateValue: computed,

      applyAllFilters: action,
    });

    this.debounceLoadAppts = debounce({ callback: () => this.loadAppointments() });
  }

  // ---------------------------
  // ONE ACTION TO UPDATE ALL FILTERS
  // ---------------------------
  applyAllFilters(statuses: string[], payments: string[], dateRange: DateRange | null) {
    this.apptStatusFilterValues = statuses;
    this.apptStatusFilter = statuses.map(v => ApptStatus.requireFromValue(v));

    this.paymentStatusFilterValues = payments;
    this.paymentStatusFilter = payments.map(v => ApptPaymentStatus.requireFromValue(v));

    this.dateRangeFilter = dateRange;

    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadAppointments(); // only ONE request
  }

  clearAllFilters() {
    this.searchQuery = "";
    this.apptStatusFilterValues = [];
    this.apptStatusFilter = [];
    this.paymentStatusFilterValues = [];
    this.paymentStatusFilter = [];
    this.dateRangeFilter = null;

    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadAppointments();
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

  get apptListStateValue() {
    return this.apptsListState.value!;
  }

  get hasSearchOrFilters() {
    return (
      !!this.searchQuery ||
      this.apptStatusFilter.length > 0 ||
      this.paymentStatusFilter.length > 0 ||
      !!this.dateRangeFilter
    );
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
          this.apptsListState = DataState.data(res.getData());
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
  //region Navigation
  navigateToAppointmentDetails(apptId: string) {
    this.navigate(replaceRouteParams(PatientAppointmentDetailsRoute, { apptId }));
  }

  navigateToPatientUploadReportsRoute(apptId: string) {
    this.navigate(replaceRouteParams(PatientUploadReportsRoute, { id: apptId }));
  }
   //endregion

}
