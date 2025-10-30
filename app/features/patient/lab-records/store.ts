import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import {
  getAllLabRecords,
  filterLabRecords,
} from "@/domain/patients/labrecords/services/lab_record_service";
import { DataState } from "@/ui/utils/data-state";

export class PatientLabRecordsStore {
  records: LabRecord[] = [];
  filteredRecords: LabRecord[] = [];

  // Filters
  searchText = "";
  paymentFilter = ""; // single value filter
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  // Data state tracking (init / loading / data / error)
  labRecordsState = DataState.init<LabRecord[]>();

  constructor() {
    makeAutoObservable(this);
  }

  async loadRecords() {
    runInAction(() => {
      this.labRecordsState = DataState.loading();
    });

    try {
      const data = await getAllLabRecords();

      runInAction(() => {
        this.records = data;
        this.filteredRecords = data;
        this.currentPage = 1;
        this.labRecordsState = DataState.data(data);
      });

      logger.info("Lab records loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load lab records", error);
      runInAction(() => {
        this.labRecordsState = DataState.error(appError);
      });
    }
  }

  applyFilters() {
    try {
      const filtered = filterLabRecords(this.records, {
        searchText: this.searchText,
        paymentStatus: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
      });

      runInAction(() => {
        this.filteredRecords = filtered;
        this.currentPage = 1;
      });

      logger.info("Filters applied to lab records", {
        searchText: this.searchText,
        paymentFilter: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
        filteredCount: filtered.length,
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to apply lab record filters", error);
      runInAction(() => {
        this.labRecordsState = DataState.error(appError);
      });
    }
  }

  clearFilters() {
    runInAction(() => {
      this.searchText = "";
      this.paymentFilter = "";
      this.fromDate = null;
      this.toDate = null;
    });

    logger.info("Lab record filters cleared");
    this.applyFilters();
  }

  changePage(page: number) {
    this.currentPage = page;
    logger.debug("Lab record page changed", { currentPage: page });
  }

  changeEntriesPerPage(size: number) {
    this.entriesPerPage = size;
    this.currentPage = 1;
    logger.debug("Entries per page updated", { entriesPerPage: size });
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
