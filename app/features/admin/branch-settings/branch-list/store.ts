// import { action, makeObservable, observable, runInAction } from "mobx";
// import { createContext, useContext } from "react";
// import type { TFunction } from "i18next";
// import type { NavigateFunction } from "react-router";
// import { DataState } from "@/ui/utils/data-state";
// import { getFacilitiesDummy, deleteFacility } from "@/domain/branch-management/services/facility-service";
// import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";
// import { adminFacilitySettings, facilityView } from "@/features/shared/routes/admin-routes";
// import { logger } from "@/core/utils/logger";
// import { AppError } from "@/core/error/app-error";
// import { toast } from "@/ui/components/toast";

// export class FacilityListPageStore {
//   t: TFunction;
//   navigate: NavigateFunction;

//   // Search / Filters / Pagination
//   searchQuery: string = "";
//   currentPage = 1;
//   pageSize = 10;
//   totalItems = 0;
//   statusFilter: boolean | null = null;
//   typeFilter: string | null = null;
//   cityFilter: string | null = null;

//   facilityListState: DataState<FacilityListItem[]> = DataState.init();

//   // Delete state
//   isDeleteConfirmationOpen: boolean = false;
//   deletingFacilityId: string | null = null;
//   isDeleteInProgress: boolean = false;

//   constructor({ t, navigate }: { t: TFunction; navigate: NavigateFunction }) {
//     this.t = t;
//     this.navigate = navigate;

//     makeObservable(this, {
//       currentPage: observable,
//       pageSize: observable,
//       totalItems: observable,
//       // filters
//       searchQuery: observable,
//       statusFilter: observable,
//       typeFilter: observable,
//       cityFilter: observable,
//       facilityListState: observable.ref,
//       // delete
//       isDeleteConfirmationOpen: observable,
//       deletingFacilityId: observable,
//       isDeleteInProgress: observable,
//       changePage: action,
//       changePageSize: action,
//       updateFiltersWithoutLoad: action,
//       applyFilters: action,
//       openDeleteConfirmation: action,
//       closeDeleteConfirmation: action,
//     });
//   }

//   get facilities() {
//     return this.facilityListState.value || [];
//   }

//   async loadFacilities() {
//     runInAction(() => {
//       this.facilityListState = DataState.loading();
//     });
//     const res = await getFacilitiesDummy(this.currentPage, this.pageSize, {
//       searchQuery: this.searchQuery,
//       statusFilter: this.statusFilter,
//       typeFilter: this.typeFilter,
//       cityFilter: this.cityFilter,
//     });

//     runInAction(() => {
//       if (res.isError()) {
//         this.facilityListState = DataState.error(res.getError());
//         this.totalItems = 0;
//         return;
//       }

//       const data = res.getData();
//       this.facilityListState = DataState.data(data.items);
//       this.totalItems = data.total;
//     });
//   }

//   changePage(page: number) {
//     this.currentPage = page;
//     this.loadFacilities();
//   }

//   changePageSize(size: number) {
//     this.pageSize = size;
//     this.currentPage = 1;
//     this.loadFacilities();
//   }

//   // Batch update filters without triggering load
//   updateFiltersWithoutLoad(updates: { 
//     searchQuery?: string; 
//     statusFilter?: boolean | null; 
//     typeFilter?: string | null; 
//     cityFilter?: string | null 
//   }) {
//     if (updates.searchQuery !== undefined) this.searchQuery = updates.searchQuery;
//     if (updates.statusFilter !== undefined) this.statusFilter = updates.statusFilter;
//     if (updates.typeFilter !== undefined) this.typeFilter = updates.typeFilter;
//     if (updates.cityFilter !== undefined) this.cityFilter = updates.cityFilter;
//   }

//   applyFilters() {
//     this.currentPage = 1;
//     this.loadFacilities();
//   }

//   navigateToDetails(facilityId: string) {
//     this.navigate(facilityView(facilityId));
//   }

//   onClickDelete(facilityId: string) {
//     this.openDeleteConfirmation(facilityId);
//   }

//   openDeleteConfirmation(facilityId: string) {
//     this.deletingFacilityId = facilityId;
//     this.isDeleteConfirmationOpen = true;
//   }

//   closeDeleteConfirmation() {
//     this.isDeleteConfirmationOpen = false;
//     this.deletingFacilityId = null;
//   }

//   async deleteFacility(facilityId: string) {
//     if (!this.deletingFacilityId) {
//       logger.error("Attempted to delete without deletingFacilityId set");
//       return;
//     }

//     try {
//       runInAction(() => {
//         this.isDeleteInProgress = true;
//       });

//       const res = await deleteFacility(facilityId);

//       if (res.isError()) {
//         throw res.getError();
//       }

//       toast.success("Facility deleted successfully");
//       this.closeDeleteConfirmation();
//       await this.loadFacilities();
//     } catch (error) {
//       logger.error("Failed to delete facility", error);
//       const appError = AppError.fromAny(error);
//       toast.error(appError.message, {
//         description: appError.description,
//       });
//     } finally {
//       runInAction(() => {
//         this.isDeleteInProgress = false;
//       });
//     }
//   }
// }

// /* Context */
// export const FacilityListContext = createContext<FacilityListPageStore | null>(null);
// export const useFacilityListStore = () => {
//   const store = useContext(FacilityListContext);
//   if (!store) throw new Error("useFacilityListStore must be used within provider");
//   return store;
// };