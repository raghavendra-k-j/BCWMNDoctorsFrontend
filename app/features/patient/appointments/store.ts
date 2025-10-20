import { makeAutoObservable, runInAction } from "mobx";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";
import { getAllAppointments, filterAppointments } from "@/domain/patients/appointments/services/appointment_service";

export class AppointmentStore {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];

  // Filters
  doctorFilter = "";
  visitTypeFilter = "";
  statusFilter = "";
  paymentFilter = "";
  typeFilter = "";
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
      doctor: this.doctorFilter,
      visitType: this.visitTypeFilter,
      status: this.statusFilter,
      paymentStatus: this.paymentFilter,
      type: this.typeFilter,
      fromDate: this.fromDate,
      toDate: this.toDate,
    });
    this.currentPage = 1;
  }

  clearFilters() {
    this.doctorFilter = "";
    this.visitTypeFilter = "";
    this.statusFilter = "";
    this.paymentFilter = "";
    this.typeFilter = "";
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
