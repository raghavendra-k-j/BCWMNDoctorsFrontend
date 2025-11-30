import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import { DataState } from "@/ui/utils/data-state";
import type { ApptListItem, ApptListResponse } from "@/domain/patients/appointments/models/appointszod";
import { PatientAppointmentDetailsRoute, PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { debounce } from '@/features/shared/utils/debounce';

export class AppointmentStore {
  // Server-side pagination data
  appointments: ApptListItem[] = [];
  totalElements: number = 0;
  
  // Filters - now sent to server
  searchText = "";
  statusFilter: string[] = [];
  paymentFilter: string[] = [];
  fromDate: Date | null = null;
  toDate: Date | null = null;

  // Pagination
  currentPage = 0; // Server uses 0-based indexing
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

  async loadAppointments(patientId?: string) {
    runInAction(() => {
      this.appointmentsState = DataState.loading();
    });

    try {
      // Build request body with filters
      const requestBody: any = {
        pageNumber: this.currentPage,
        pageSize: this.entriesPerPage,
      };

      // Add filters if present
      if (this.searchText) {
        requestBody.searchQuery = this.searchText;
      }

      if (this.statusFilter.length > 0) {
        requestBody.statuses = this.statusFilter;
      }

      if (this.paymentFilter.length > 0) {
        requestBody.paymentStatuses = this.paymentFilter;
      }

      if (this.fromDate) {
        requestBody.slotStartsAt = this.fromDate.toISOString();
      }

      if (this.toDate) {
        const end = new Date(this.toDate);
        end.setHours(23, 59, 59, 999);
        requestBody.slotEndsAt = end.toISOString();
      }

      if (patientId) {
        requestBody.patientId = patientId;
      }

      const res = await getAppointmentById(requestBody);

      runInAction(() => {
        if (res.isData()) {
          const response = res.getData();
          this.appointments = response.content;
          this.totalElements = response.totalElements;
          this.appointmentsState = DataState.data(response);
        } else {
          this.appointmentsState = DataState.error(res.getError());
        }
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }

  // Called when filters change
  applyFilters() {
    // Reset to first page when filters change
    this.currentPage = 0;
    this.loadAppointments();
  }

  // Called when search text changes (with debounce)
  changeSearchText(text: string) {
    this.searchText = text;
    this.currentPage = 0;
    this.debounceLoadAppts();
  }

  // Called when filters are cleared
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

  setFromDate(date: Date | null) {
    this.fromDate = date;
  }

  setToDate(date: Date | null) {
    this.toDate = date;
  }

  changePageNumber(pageNumber: number) {
    this.currentPage = pageNumber;
    this.loadAppointments();
  }

  changePageSize(pageSize: number) {
    this.entriesPerPage = pageSize;
    this.currentPage = 0;
    this.loadAppointments();
  }

  get totalPages() {
    return Math.ceil(this.totalElements / this.entriesPerPage);
  }

  get currentAppointments() {
    // No slicing needed - server returns the correct page
    return this.appointments;
  }
}