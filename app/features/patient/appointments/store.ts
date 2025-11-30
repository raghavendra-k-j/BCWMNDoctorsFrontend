// src/.../appointments/appointment-store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DataState } from "@/ui/utils/data-state";
import type { ApptListItem, ApptListResponse } from "@/domain/patients/appointments/models/appointszod";
import { PatientAppointmentDetailsRoute, PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { debounce } from "@/features/shared/utils/debounce";

export class AppointmentStore {
  appointments: ApptListItem[] = [];
  totalElements: number = 0;

  // Filters (sent to server)
  searchText = "";
  statusFilter: string[] = [];
  paymentFilter: string[] = [];
  fromDate: Date | null = null;
  toDate: Date | null = null;

  // Pagination (server uses 0-based)
  currentPage = 0;
  entriesPerPage = 10;

  appointmentsState = DataState.init();
  navigate!: (path: string) => void;

  private debounceLoadAppts: () => void;

  constructor() {
    makeAutoObservable(this);
    this.debounceLoadAppts = debounce({
      callback: () => this.loadAppointments()
    });
  }

  setNavigator(navigateFn: (path: string) => void) {
    this.navigate = navigateFn;
  }

  navigateToAppointmentDetails(apptId: string) {
    if (!this.navigate) return;
    this.navigate(
      replaceRouteParams(PatientAppointmentDetailsRoute, { apptId })
    );
  }

  navigateToPatientUploadReportsRoute(id: string) {
    if (!this.navigate) return;
    this.navigate(
      replaceRouteParams(PatientUploadReportsRoute, { id })
    );
  }

  // ----------------------------------------------------------------------
  // SERVER-SIDE QUERY
  // ----------------------------------------------------------------------
  async loadAppointments(patientId?: string) {
    runInAction(() => {
      this.appointmentsState = DataState.loading();
    });

    try {
      const body: any = {
        pageNumber: this.currentPage,
        pageSize: this.entriesPerPage,
      };

      if (this.searchText) body.searchQuery = this.searchText;
      if (this.statusFilter.length) body.statuses = this.statusFilter;
      if (this.paymentFilter.length) body.paymentStatuses = this.paymentFilter;

      if (this.fromDate) body.slotStartsAt = this.fromDate.toISOString();
      if (this.toDate) {
        const end = new Date(this.toDate);
        end.setHours(23, 59, 59, 999);
        body.slotEndsAt = end.toISOString();
      }

      if (patientId) body.patientId = patientId;

      const res = await getAppointmentById(body);

      runInAction(() => {
        if (res.isData()) {
          const data: ApptListResponse = res.getData();
          this.appointments = data.content;
          this.totalElements = data.totalElements;
          this.appointmentsState = DataState.data(data);
        } else {
          this.appointmentsState = DataState.error(res.getError());
        }
      });
    } catch (e) {
      runInAction(() => {
        this.appointmentsState = DataState.error(AppError.fromAny(e));
      });
    }
  }

  // ----------------------------------------------------------------------
  // FILTER ACTIONS - now reload from server
  // ----------------------------------------------------------------------
  applyFilters() {
    this.currentPage = 0;
    this.loadAppointments();
  }

  changeSearchText(txt: string) {
    this.searchText = txt;
    this.currentPage = 0;
    this.debounceLoadAppts();
  }

  clearFilters() {
    runInAction(() => {
      this.searchText = "";
      this.statusFilter = [];
      this.paymentFilter = [];
      this.fromDate = null;
      this.toDate = null;
      this.currentPage = 0;
    });

    this.loadAppointments();
  }

  setFromDate(d: Date | null) {
    this.fromDate = d;
  }

  setToDate(d: Date | null) {
    this.toDate = d;
  }

  changePageNumber(page: number) {
    this.currentPage = page;
    this.loadAppointments();
  }

  changePageSize(size: number) {
    this.entriesPerPage = size;
    this.currentPage = 0;
    this.loadAppointments();
  }

  // ----------------------------------------------------------------------
  // GETTERS
  // ----------------------------------------------------------------------
  get totalPages() {
    return Math.ceil(this.totalElements / this.entriesPerPage);
  }

  get currentAppointments() {
    return this.appointments;
  }
}
