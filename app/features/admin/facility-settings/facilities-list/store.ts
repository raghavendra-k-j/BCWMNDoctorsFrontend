import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { TFunction } from "i18next";
import type { NavigateFunction } from "react-router";
import { DataState } from "@/ui/utils/data-state";
import { getFacilitiesDummy } from "@/domain/facilitymgmt/services/facility-service";
import type { FacilityListItem } from "@/domain/facilitymgmt/models/facility-list-item";
import { adminFacilitySettings ,facilityView} from "@/features/shared/routes/admin-routes";
import { fa } from "zod/v4/locales";

export class FacilityListPageStore {
  t: TFunction;
  navigate: NavigateFunction;

  // Search / Filters / Pagination
  searchQuery: string = "";
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  statusFilter: boolean | null = null;
  typeFilter: string | null = null;
  cityFilter: string | null = null;

  facilityListState: DataState<FacilityListItem[]> = DataState.init();

  constructor({ t, navigate }: { t: TFunction; navigate: NavigateFunction }) {
    this.t = t;
    this.navigate = navigate;

    makeObservable(this, {
      currentPage: observable,
      pageSize: observable,
      totalItems: observable,
      // filters
      searchQuery: observable,
      statusFilter: observable,
      typeFilter: observable,
      cityFilter: observable,
      facilityListState: observable.ref,
      changePage: action,
      changePageSize: action,
      updateFiltersWithoutLoad: action,
      applyFilters: action,
    });
  }

  get facilities() {
    return this.facilityListState.value || [];
  }

  async loadFacilities() {
    runInAction(() => {
      this.facilityListState = DataState.loading();
    });
    const res = await getFacilitiesDummy(this.currentPage, this.pageSize, {
      searchQuery: this.searchQuery,
      statusFilter: this.statusFilter,
      typeFilter: this.typeFilter,
      cityFilter: this.cityFilter,
    });

    runInAction(() => {
      if (res.isError()) {
        this.facilityListState = DataState.error(res.getError());
        this.totalItems = 0;
        return;
      }

      const data = res.getData();
      this.facilityListState = DataState.data(data.items);
      this.totalItems = data.total;
    });
  }

  changePage(page: number) {
    this.currentPage = page;
    this.loadFacilities();
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadFacilities();
  }

  // Batch update filters without triggering load
  updateFiltersWithoutLoad(updates: { searchQuery?: string; statusFilter?: boolean | null; typeFilter?: string | null; cityFilter?: string | null }) {
    if (updates.searchQuery !== undefined) this.searchQuery = updates.searchQuery;
    if (updates.statusFilter !== undefined) this.statusFilter = updates.statusFilter;
    if (updates.typeFilter !== undefined) this.typeFilter = updates.typeFilter;
    if (updates.cityFilter !== undefined) this.cityFilter = updates.cityFilter;
  }

  applyFilters() {
    this.currentPage = 1;
    this.loadFacilities();
  }

  navigateToDetails(facilityId: string) {
    this.navigate(facilityView(facilityId));
  }
}

/* Context */
export const FacilityListContext = createContext<FacilityListPageStore | null>(null);
export const useFacilityListStore = () => {
  const store = useContext(FacilityListContext);
  if (!store) throw new Error("useFacilityListStore must be used within provider");
  return store;
};
