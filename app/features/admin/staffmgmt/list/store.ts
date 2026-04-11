import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { SortCriteria, SortDirection } from "@/domain/common/models/sort-criteria";
import { QueryStaffsReqSchema, type QueryStaffReq } from "@/domain/usermgmt/models/query-staff-models";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { deactivateStaffById, queryStaff } from "@/domain/usermgmt/services/staffs-service";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { adminStaffDetailsRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { StaffListRouteType } from "../../staffmgmt/route-type";

//region Context and Hook
export const StaffListContext = createContext<StaffListStore | null>(null);
export const useStaffListStore = () => {
    const store = useContext(StaffListContext);
    if (!store) {
        throw new Error("useStaffListStore must be used within a StaffListContext.Provider");
    }
    return store;
};
//endregion

//region Types
type StaffListStoreProps = {
    navigate: NavigateFunction;
    routeType: StaffListRouteType;
    sessionStore: SessionStore;
    t: TFunction;
}

/** Sort fields shared by both the staff list and doctors list views. */
export type StaffSortField =
    | "name"                    // shared
    | "isActive"                // shared
    | "createdAt"               // shared
    | "accountSetupCompleted"   // staff list only
    | "roleName"                // staff list only
    | "speciality"              // doctors list only
    | "registrationNo"          // doctors list only
    | "yearsOfExperience";      // doctors list only
//endregion

//region Store
export class StaffListStore {

    navigate: NavigateFunction;
    routeType: StaffListRouteType;
    sessionStore: SessionStore;
    t: TFunction;

    // Search, Pagination, Filters
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;
    searchQuery: string = '';
    rolesFilter: Set<string> = new Set();
    isActiveFilter: boolean | null = true;
    rolesSearchQuery: string = '';

    // Sorting — shared
    nameSort: SortDirection | null = null;
    isActiveSort: SortDirection | null = null;
    createdAtSort: SortDirection | null = null;
    // Sorting — staff list only
    accountSetupSort: SortDirection | null = null;
    roleSort: SortDirection | null = null;
    // Sorting — doctors list only
    specialitySort: SortDirection | null = null;
    registrationNoSort: SortDirection | null = null;
    experienceSort: SortDirection | null = null;

    // Data
    roles: StaffRoleBase[] = [];
    deactivatingStaffMember: StaffListItem | null = null;

    // Data States
    initLoadStatus: DataState<void> = DataState.init();
    staffListState: DataState<PagedRes<StaffListItem>> = DataState.init();

    private debouncedLoadUsers: () => void;

    constructor({ navigate, routeType, sessionStore, t }: StaffListStoreProps) {
        this.navigate = navigate;
        this.routeType = routeType;
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable(this, {
            // Search, Pagination, Filters
            currentPage: observable,
            pageSize: observable,
            searchQuery: observable,
            rolesSearchQuery: observable,
            rolesFilter: observable.shallow,
            isActiveFilter: observable,

            // Sorting — shared
            nameSort: observable,
            isActiveSort: observable,
            createdAtSort: observable,
            // Sorting — staff list only
            accountSetupSort: observable,
            roleSort: observable,
            // Sorting — doctors list only
            specialitySort: observable,
            registrationNoSort: observable,
            experienceSort: observable,

            // Data States
            initLoadStatus: observable.ref,
            staffListState: observable.ref,
            deactivatingStaffMember: observable.ref,
        });

        this.debouncedLoadUsers = debounce({ callback: () => this.loadUsersList() });
    }

    mount() {
        if (this.initLoadStatus.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        // cleanup if needed
    }


    //region Common Getters
    get actor() {
        return this.sessionStore.adminUser;
    }

    get isDoctorsListPage() {
        return this.routeType === StaffListRouteType.DOCTORS;
    }

    get staffQueryRes(): PagedRes<StaffListItem> {
        return this.staffListState.value!;
    }

    get staffList() {
        return this.staffListState.value!.content;
    }
    //endregion



    //region Search, Pagination, Filters
    private _updateFilterAndReload(updateAction: () => void) {
        runInAction(() => {
            updateAction();
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadUsersList();
    }

    changeRoleFilters(roles: Set<number>) {
        this._updateFilterAndReload(() => {
            this.rolesFilter.clear();
            roles.forEach(r => this.rolesFilter.add(r.toString()));
        });
    }

    changeActiveStatus(isActive: boolean | null) {
        this._updateFilterAndReload(() => {
            this.isActiveFilter = isActive;
        });
    }

    changePageSize(pageSize: number) {
        this._updateFilterAndReload(() => {
            this.pageSize = pageSize;
        });
    }

    changeSearchQuery(searchQuery: string) {
        runInAction(() => {
            this.searchQuery = searchQuery;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.debouncedLoadUsers();
    }

    changePage(pageNumber: number) {
        runInAction(() => {
            this.currentPage = pageNumber;
        });
        this.loadUsersList();
    }

    hasSearchOrFilters() {
        if (this.searchQuery.trim() !== '') return true;
        if (this.isActiveFilter !== null) return true;
        if (this.rolesFilter.size > 0) return true;
        return false;
    }

    changeSort(field: StaffSortField, direction: SortDirection | null) {
        runInAction(() => {
            this.clearAllSorts();
            switch (field) {
                case "name":                  this.nameSort = direction;         break;
                case "isActive":              this.isActiveSort = direction;     break;
                case "createdAt":             this.createdAtSort = direction;    break;
                case "accountSetupCompleted": this.accountSetupSort = direction; break;
                case "roleName":              this.roleSort = direction;         break;
                case "speciality":            this.specialitySort = direction;   break;
                case "registrationNo":        this.registrationNoSort = direction; break;
                case "yearsOfExperience":     this.experienceSort = direction;   break;
            }
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadUsersList();
    }

    private clearAllSorts() {
        this.nameSort = null;
        this.isActiveSort = null;
        this.createdAtSort = null;
        this.accountSetupSort = null;
        this.roleSort = null;
        this.specialitySort = null;
        this.registrationNoSort = null;
        this.experienceSort = null;
    }

    private buildSortCriteria(): SortCriteria[] | null {
        const criteria: SortCriteria[] = [];
        if (this.nameSort)         criteria.push({ field: "name",                  direction: this.nameSort });
        if (this.isActiveSort)     criteria.push({ field: "isActive",              direction: this.isActiveSort });
        if (this.createdAtSort)    criteria.push({ field: "createdAt",             direction: this.createdAtSort });
        if (this.accountSetupSort) criteria.push({ field: "accountSetupCompleted", direction: this.accountSetupSort });
        if (this.roleSort)         criteria.push({ field: "roleName",              direction: this.roleSort });
        if (this.specialitySort)   criteria.push({ field: "speciality",            direction: this.specialitySort });
        if (this.registrationNoSort) criteria.push({ field: "registrationNo",      direction: this.registrationNoSort });
        if (this.experienceSort)   criteria.push({ field: "yearsOfExperience",     direction: this.experienceSort });
        return criteria.length > 0 ? criteria : null;
    }
    //endregion


    //region Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadStatus = DataState.loading();
            });

            const rolesRes = (await lookupRoles({
                searchQuery: null,
                isActive: null,
                roleTypes: this.isDoctorsListPage ? [StaffRoleType.DOCTOR.value] : [],
            })).getOrThrow();

            runInAction(() => {
                this.roles = rolesRes;
                this.initLoadStatus = DataState.data(undefined);

                // Pre-filter if on Doctors page
                if (this.isDoctorsListPage) {
                    this.rolesFilter = new Set(rolesRes.map(r => r.roleId));
                }
            });
            this.loadUsersList();
        }
        catch (error) {
            logger.error("Error loading staff list init data:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initLoadStatus = DataState.error(appError);
            });
        }
    }

    async loadUsersList() {
        try {
            runInAction(() => {
                this.staffListState = DataState.loading();
            });
            const req: QueryStaffReq = QueryStaffsReqSchema.parse({
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.isActiveFilter,
                roleIds: this.rolesFilter.size > 0 ? Array.from(this.rolesFilter) : null,
                sortCriteria: this.buildSortCriteria(),
            });
            const res = (await queryStaff(req)).getOrThrow();
            runInAction(() => {
                this.staffListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading users list:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.staffListState = DataState.error(appError);
            });
        }
    }

    resetAndLoadUsersList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            this.isActiveFilter = true;
            this.clearAllSorts();
            if (this.isDoctorsListPage) {
                this.rolesFilter = new Set(this.roles.map(r => r.roleId));
            }
            else {
                this.rolesFilter.clear();
            }
        });
        this.loadUsersList();
    }
    //endregion

    //region User Operations
    navigateToStaffDetails(staffId: string): void {
        this.navigate(replaceRouteParams(adminStaffDetailsRoute, { staffId: staffId }));
    }

    setDeactivateModalStaffMember(staffItem: StaffListItem | null) {
        runInAction(() => {
            this.deactivatingStaffMember = staffItem;
        });
    }

    async deactivateStaffMember(staffId: string, reason: string): Promise<ResEither<AppError, void>> {
        try {
            await deactivateStaffById({ staffId: staffId, reason: reason });
            return ResEither.data(undefined);
        }
        catch (error) {
            logger.error("Error deactivating staff member:", error);
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
    //endregion
}
//endregion