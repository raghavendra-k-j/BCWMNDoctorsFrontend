import { makeAutoObservable, runInAction } from "mobx";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";
import { getAllAppointments, filterAppointments } from "@/domain/patients/appointments/services/appointment_service";

export class AppointmentStore {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];

  // Filters
  searchText = "";
  statusFilter: string[] = [];       // <- array now
  paymentFilter: string[] = [];      // <- array now
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  constructor() {
    makeAutoObservable(this);
  }

  async loadAppointments() {
    const data = await getAllAppointments();
    runInAction(() => {
      this.appointments = data;
      this.filteredAppointments = data;
      this.currentPage = 1;
    });
  }

  applyFilters() {
    this.filteredAppointments = filterAppointments(this.appointments, {
      searchText: this.searchText,
      status: this.statusFilter,        // pass array
      paymentStatus: this.paymentFilter, // pass array
      fromDate: this.fromDate,
      toDate: this.toDate,
    });
    this.currentPage = 1;
  }

  clearFilters() {
    this.searchText = "";
    this.statusFilter = [];
    this.paymentFilter = [];
    this.fromDate = null;
    this.toDate = null;
    this.applyFilters();
  }

  get totalPages() {
    return Math.ceil(this.filteredAppointments.length / this.entriesPerPage);
  }

  get currentAppointments() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    const end = this.currentPage * this.entriesPerPage;
    return this.filteredAppointments.slice(start, end);
  }
}
