import { makeObservable, observable, action, computed, runInAction } from "mobx";
import type { TFunction } from "i18next";
import { ConsultationMode, type DoctorFee, DoctorFeeStatus, DoctorFeeType } from "@/domain/doctor-fee-management/models/model";
import { getDoctorFeesDummy, deleteDoctorFeeDummy } from "@/domain/doctor-fee-management/services/services";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";
import { debounce } from "@/features/shared/utils/debounce";

export interface DoctorFeeListStoreProps {
  t: TFunction;
}

export class DoctorFeeListStore {
  t: TFunction;

  // Search and Pagination
  searchQuery: string = "";
  currentPage: number = 0;
  pageSize: number = 10;

  // Filters
  filterBranch: string | null = null;
  filterDoctor: string | null = null;
  filterMode: ConsultationMode | null = null;
  filterType: string | null = null;
  filterStatus: DoctorFeeStatus | null = null;

  // List State
  listState: DataState<DoctorFee[]> = DataState.init();

  private debounceLoad: () => void;

  constructor({ t }: DoctorFeeListStoreProps) {
    this.t = t;
    makeObservable(this, {
      searchQuery: observable,
      currentPage: observable,
      pageSize: observable,
      filterBranch: observable,
      filterDoctor: observable,
      filterMode: observable,
      filterType: observable,
      filterStatus: observable,
      listState: observable.ref,

      setSearchQuery: action,
      setCurrentPage: action,
      setPageSize: action,
      updateFilters: action,
      clearFilters: action,
      loadFees: action,
      deleteFee: action,

      filteredItems: computed,
    });

    this.debounceLoad = debounce({ callback: () => this.loadFees() });
  }

  setSearchQuery(query: string) {
    this.searchQuery = query;
    this.currentPage = 0;
    this.debounceLoad();
  }

  setCurrentPage(page: number) {
    this.currentPage = page;
    this.loadFees();
  }

  setPageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadFees();
  }

  updateFilters(updates: {
    branch?: string | null;
    doctor?: string | null;
    mode?: ConsultationMode | null;
    type?: string | null;
    status?: DoctorFeeStatus | null;
  }) {
    if (updates.branch !== undefined) this.filterBranch = updates.branch;
    if (updates.doctor !== undefined) this.filterDoctor = updates.doctor;
    if (updates.mode !== undefined) this.filterMode = updates.mode;
    if (updates.type !== undefined) this.filterType = updates.type;
    if (updates.status !== undefined) this.filterStatus = updates.status;
    this.loadFees();
  }

  clearFilters() {
    this.searchQuery = "";
    this.filterBranch = null;
    this.filterDoctor = null;
    this.filterMode = null;
    this.filterType = null;
    this.filterStatus = null;
    this.loadFees();
  }

  async loadFees() {
    try {
      runInAction(() => {
        this.listState = DataState.loading();
      });

      const data = await getDoctorFeesDummy();

      runInAction(() => {
        this.listState = DataState.data(data);
      });
    } catch (error) {
      runInAction(() => {
        this.listState = DataState.error(toAppError(error));
      });
    }
  }

  async deleteFee(id: string) {
    try {
      await deleteDoctorFeeDummy(id);
      await this.loadFees();
    } catch (error) {
      console.error("Failed to delete doctor fee", error);
    }
  }

  get filteredItems() {
    if (!this.listState.isLoaded) return [];

    return this.listState.value!.filter(i => {
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        const matchesSearch =
          i.doctorName.toLowerCase().includes(query) ||
          i.branchName.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      if (this.filterBranch && i.branchName !== this.filterBranch) return false;
      if (this.filterDoctor && i.doctorName !== this.filterDoctor) return false;
      if (this.filterMode && i.mode !== this.filterMode) return false;
      if (this.filterType && i.type !== this.filterType) return false;
      if (this.filterStatus && i.status !== this.filterStatus) return false;

      return true;
    });
  }
}
