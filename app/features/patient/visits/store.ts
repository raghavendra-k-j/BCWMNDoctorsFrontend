import { makeAutoObservable, runInAction } from "mobx";
import { parseApiError } from "@/infra/api/api-error-utils";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { Visit } from "@/domain/patients/visits/models/visit_model";
import { getAllVisits, filterVisits } from "@/domain/patients/visits/services/visits_service";
import { DataState } from "@/ui/utils/data-state";

export class VisitStore {
  visits: Visit[] = [];
  filteredVisits: Visit[] = [];

  // Filters
  searchText = "";
  statusFilter: string[] = [];
  paymentFilter: string[] = [];
  fromDate: Date | null = null;
  toDate: Date | null = null;

  currentPage = 1;
  entriesPerPage = 5;

  visitsState = DataState.init<Visit[]>();

  constructor() {
    makeAutoObservable(this);
  }

  async loadVisits() {
    runInAction(() => {
      this.visitsState = DataState.loading();
    });

    try {
      const data = await getAllVisits();
      runInAction(() => {
        this.visits = data;
        this.filteredVisits = data;
        this.currentPage = 1;
        this.visitsState = DataState.data(data);
      });
      logger.info("Visits loaded successfully", { count: data.length });
    } catch (error) {
      const appError = toAppError(error);
      logger.error("Failed to load visits", error);
      runInAction(() => {
        this.visitsState = DataState.error(appError);
      });
    }
  }

  applyFilters() {
    try {
      const filtered = filterVisits(this.visits, {
        searchText: this.searchText,
        status: this.statusFilter,
        paymentStatus: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
      });

      runInAction(() => {
        this.filteredVisits = filtered;
        this.currentPage = 1;
      });

      logger.info("Filters applied to visits", {
        searchText: this.searchText,
        statusFilter: this.statusFilter,
        paymentFilter: this.paymentFilter,
        fromDate: this.fromDate,
        toDate: this.toDate,
        filteredCount: filtered.length,
      });
    } catch (error) {
      const appError = toAppError(error);
      logger.error("Failed to apply visit filters", error);
      runInAction(() => {
        this.visitsState = DataState.error(appError);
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

    logger.info("Visit filters cleared");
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
    logger.debug("Visit page changed", { currentPage: page });
  }

  changeEntriesPerPage(size: number) {
    this.entriesPerPage = size;
    this.currentPage = 1;
    logger.debug("Entries per page updated", { entriesPerPage: size });
  }

  get totalPages() {
    return Math.ceil(this.filteredVisits.length / this.entriesPerPage);
  }

  get currentVisits() {
    const start = (this.currentPage - 1) * this.entriesPerPage;
    const end = this.currentPage * this.entriesPerPage;
    return this.filteredVisits.slice(start, end);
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
}
