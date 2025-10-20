// domain/patients/visits/stores/visit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import type { Visit } from "@/domain/patients/visits/models/visit_model";
import { getAllVisits, filterVisits } from "@/domain/patients/visits/services/visits_service";

export class VisitStore {
  visits: Visit[] = [];
  filteredVisits: Visit[] = [];

  // Filters
  patientFilter = "";
  doctorFilter = "";
  departmentFilter = "";
  statusFilter = "";
  paymentFilter = "";
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  constructor() {
    makeAutoObservable(this);
  }

  async loadVisits() {
    const data = await getAllVisits();
    runInAction(() => {
      this.visits = data;
      this.filteredVisits = data;
      this.currentPage = 1;
    });
  }

  applyFilters() {
    this.filteredVisits = filterVisits(this.visits, {
      patient: this.patientFilter,
      doctor: this.doctorFilter,
      department: this.departmentFilter,
      status: this.statusFilter,
      paymentStatus: this.paymentFilter,
      fromDate: this.fromDate,
      toDate: this.toDate,
    });
    this.currentPage = 1;
  }

  clearFilters() {
    this.patientFilter = "";
    this.doctorFilter = "";
    this.departmentFilter = "";
    this.statusFilter = "";
    this.paymentFilter = "";
    this.fromDate = null;
    this.toDate = null;
    this.applyFilters();
  }

  get totalPages() {
    return Math.ceil(this.filteredVisits.length / this.entriesPerPage);
  }

  get currentVisits() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    const end = this.currentPage * this.entriesPerPage;
    return this.filteredVisits.slice(start, end);
  }
}
