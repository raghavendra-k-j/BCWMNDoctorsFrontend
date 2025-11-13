import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";
import {
  getAllAppointments,
  filterAppointments,
  uploadAppointmentReport, // ✅ added
} from "@/domain/patients/appointments/services/appointment_service";
import { DataState } from "@/ui/utils/data-state";

export class AppointmentStore {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];

  searchText = "";
  statusFilter: string[] = [];
  paymentFilter: string[] = [];
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  appointmentsState = DataState.init<Appointment[]>();

  constructor() {
    makeAutoObservable(this);
  }

  async loadAppointments() {
    runInAction(() => {
      this.appointmentsState = DataState.loading();
    });

    try {
      const data = await getAllAppointments();

      runInAction(() => {
        this.appointments = data;
        this.filteredAppointments = data;
        this.currentPage = 1;
        this.appointmentsState = DataState.data(data);
      });

      logger.info("Appointments loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load appointments", error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }

  applyFilters() {
    try {
      const filtered = filterAppointments(this.appointments, {
        searchText: this.searchText,
        status: this.statusFilter,
        paymentStatus: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
      });

      runInAction(() => {
        this.filteredAppointments = filtered;
        this.currentPage = 1;
      });

      logger.info("Filters applied to appointments", {
        searchText: this.searchText,
        statusFilter: this.statusFilter,
        paymentFilter: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
        filteredCount: filtered.length,
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to apply filters on appointments", error);
      runInAction(() => {
        this.appointmentsState = DataState.error(appError);
      });
    }
  }

  clearFilters() {
    runInAction(() => {
      this.searchText = "";
      this.statusFilter = [];
      this.paymentFilter = [];
      this.fromDate = null;
      this.toDate = null;
    });

    logger.info("Appointment filters cleared");
    this.applyFilters();
  }

  setFromDate(date: Date | null) {
    this.fromDate = date;
  }

  setToDate(date: Date | null) {
    this.toDate = date;
  }

  changePage(page: number) {
    this.currentPage = page;
    logger.debug("Appointment page changed", { currentPage: page });
  }

  changeEntriesPerPage(size: number) {
    this.entriesPerPage = size;
    this.currentPage = 1;
    logger.debug("Entries per page updated", { entriesPerPage: size });
  }

  get totalPages() {
    return Math.ceil(this.filteredAppointments.length / this.entriesPerPage);
  }

  get currentAppointments() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    const end = this.currentPage * this.entriesPerPage;
    return this.filteredAppointments.slice(start, end);
  }

  get hasActiveFilters() {
    return (
      this.searchText ||
      this.statusFilter.length > 0 ||
      this.paymentFilter.length > 0 ||
      this.fromDate ||
      this.toDate
    );
  }

  // ✅ New upload function
  async uploadReport(appointmentId: number, reportType: string, file: File) {
    try {
      const uploadedReport = await uploadAppointmentReport({
        appointmentId,
        reportType,
        file,
      });

      logger.info("Report uploaded successfully", uploadedReport);
      alert(`Report "${uploadedReport.fileName}" uploaded successfully!`);
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to upload report", error);
      alert("Failed to upload report.");
    }
  }
}
