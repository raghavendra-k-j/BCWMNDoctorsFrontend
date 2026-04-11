// features/patient/lab-records/store.ts
import { toAppError } from "@/core/error/app-error-factory";
import type { DateRange } from "@/core/types/date-range";
import type { LabRecord, LabRecordListResponse } from "@/domain/patients/labrecords/models/lab_record_model";
import { getLabRecords } from "@/domain/patients/labrecords/services/lab_record_service";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hooks
export const PatientLabRecordsContext = createContext<PatientLabRecordsStore | null>(null);

export function usePatientLabRecordsStore() {
  const context = useContext(PatientLabRecordsContext);
  if (!context) {
    throw new Error("usePatientLabRecordsStore must be used within PatientLabRecordsContext.Provider");
  }
  return context;
}
//endregion

//region Types
export type PatientLabRecordsStoreProps = {
  t: TFunction;
  patientId: string;
};
//endregion

//region Store
export class PatientLabRecordsStore {
  t: TFunction;
  patientId: string;

  // Search and Pagination
  searchQuery: string = "";
  currentPage: number = DEFAULT_PAGE_NUMBER;
  pageSize: number = DEFAULT_PAGE_SIZE;
  private debounceLoadRecords: () => void;

  // Filters
  locationFilter: string[] = [];
  dateRangeFilter: DateRange | null = null;

  // List State
  labRecordsListState: DataState<LabRecordListResponse> = DataState.init();

  constructor({ t, patientId }: PatientLabRecordsStoreProps) {
    this.t = t;
    this.patientId = patientId;

    makeObservable(this, {
      // Search and Pagination
      searchQuery: observable,
      currentPage: observable,
      pageSize: observable,
      changeSearchQuery: action,
      changePageNumber: action,
      changePageSize: action,

      // Filters
      locationFilter: observable.shallow,
      dateRangeFilter: observable.ref,
      hasSearchOrFilters: computed,

      // Batch update methods
      updateFiltersWithoutLoad: action,
      applyFilters: action,

      // List State
      labRecordsListState: observable.ref,
      labRecordsListStateValue: computed,
    });

    this.debounceLoadRecords = debounce({ callback: () => this.loadRecords() });
  }

  //region Search and Pagination
  changeSearchQuery(searchQuery: string) {
    this.searchQuery = searchQuery;
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.debounceLoadRecords();
  }

  changePageNumber(pageNumber: number) {
    this.currentPage = pageNumber;
    this.loadRecords();
  }

  changePageSize(pageSize: number) {
    this.pageSize = pageSize;
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadRecords();
  }
  //endregion

  //region Batch Filter Updates
  updateFiltersWithoutLoad(updates: {
    searchQuery?: string;
    locationFilter?: string[];
    dateRangeFilter?: DateRange | null;
  }) {
    if (updates.searchQuery !== undefined) {
      this.searchQuery = updates.searchQuery;
    }

    if (updates.locationFilter !== undefined) {
      this.locationFilter = updates.locationFilter;
    }

    if (updates.dateRangeFilter !== undefined) {
      this.dateRangeFilter = updates.dateRangeFilter;
    }
  }

  applyFilters() {
    this.currentPage = DEFAULT_PAGE_NUMBER;
    this.loadRecords();
  }
  //endregion

  //region Old individual filter methods (kept for compatibility)
  changeLocationFilter(locations: string[]) {
    this.updateFiltersWithoutLoad({ locationFilter: locations });
    this.applyFilters();
  }

  changeDateRangeFilter(dateRange: DateRange | null) {
    this.updateFiltersWithoutLoad({ dateRangeFilter: dateRange });
    this.applyFilters();
  }

  clearAllFilters() {
    this.updateFiltersWithoutLoad({
      searchQuery: "",
      locationFilter: [],
      dateRangeFilter: null,
    });
    this.applyFilters();
  }
  //endregion

  get labRecordsListStateValue() {
    return this.labRecordsListState.value!;
  }

  get hasSearchOrFilters() {
    if (this.searchQuery) return true;
    if (this.locationFilter.length > 0) return true;
    if (this.dateRangeFilter) return true;
    return false;
  }

  async loadRecords() {
    try {
      runInAction(() => {
        this.labRecordsListState = DataState.loading();
      });

      const body: any = {
        page: this.currentPage,
        size: this.pageSize,
        patientId: this.patientId,
        reportType: "",
        reportName: "",
        reportDoneFacilityName: "",
        reportOriginalName: "",
        reportDoneLocation: "",
        fromDate: "",
        toDate: "",
        sortBy: "CreatedAt",
        sortDirection: "ascending"
      };

      // Map search query to appropriate fields
      if (this.searchQuery) {
        // You can search across multiple fields
        body.reportType = this.searchQuery;
        body.reportOriginalName = this.searchQuery;
        body.reportDoneFacilityName = this.searchQuery;
      }

      // Map location filter
      if (this.locationFilter.length > 0) {
        // If multiple locations selected, you might need to handle this differently
        // depending on your API. For now, joining with comma:
        body.reportDoneLocation = this.locationFilter.join(",");
      }

      // Map date range filter
      if (this.dateRangeFilter) {
        if (this.dateRangeFilter.startDate) {
          body.fromDate = this.dateRangeFilter.startDate.toISOString().split('T')[0];
        }
        if (this.dateRangeFilter.endDate) {
          const endDate = new Date(this.dateRangeFilter.endDate);
          endDate.setHours(23, 59, 59, 999);
          body.toDate = endDate.toISOString().split('T')[0];
        }
      }

      const res = await getLabRecords(body);

      runInAction(() => {
        if (res.isData()) {
          const data: LabRecordListResponse = res.getData();
          this.labRecordsListState = DataState.data(data);
        } else {
          this.labRecordsListState = DataState.error(res.getError());
        }
      });
    } catch (error) {
      const appError = toAppError(error);
      runInAction(() => {
        this.labRecordsListState = DataState.error(appError);
      });
    }
  }
  //endregion
}
//endregion