import { makeAutoObservable, runInAction } from "mobx";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { getAllLabRecords, filterLabRecords } from "@/domain/patients/labrecords/services/lab_record_service";

export class PatientLabRecordsStore {
  records: LabRecord[] = [];
  filteredRecords: LabRecord[] = [];

  // Filters
  searchText = ""; // single text filter
  paymentFilter = ""; // "" = All Status
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  constructor() {
    makeAutoObservable(this);
  }

  async loadRecords() {
    const data = await getAllLabRecords();
    runInAction(() => {
      this.records = data;
      this.filteredRecords = data;
      this.currentPage = 1;
    });
  }

  applyFilters() {
    this.filteredRecords = filterLabRecords(this.records, {
      searchText: this.searchText,
      paymentStatus: this.paymentFilter,
      fromDate: this.fromDate,
      toDate: this.toDate,
    });
    this.currentPage = 1;
  }

  clearFilters() {
    this.searchText = "";
    this.paymentFilter = "";
    this.fromDate = null;
    this.toDate = null;
    this.applyFilters();
  }

  get totalPages() {
    return Math.ceil(this.filteredRecords.length / this.entriesPerPage);
  }

  get currentRecords() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    const end = this.currentPage * this.entriesPerPage;
    return this.filteredRecords.slice(start, end);
  }
}
