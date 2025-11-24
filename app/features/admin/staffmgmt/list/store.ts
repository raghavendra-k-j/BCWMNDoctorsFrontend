import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { type QueryStaffReq } from "@/domain/usermgmt/models/query-staff-models";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { queryStaff, deactivateStaffById } from "@/domain/usermgmt/services/staffs-service";
import { adminStaffDetailsRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { StaffListRouteType } from "../../staffmgmt/route-type";
import type { StaffId } from "@/domain/common/types/staff-id";
import { toAppError } from "@/core/error/app-error-factory";
import { DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { createContext, useContext } from "react";
import type { SessionStore } from "@/features/session/store";
import { canCreateStaff, canDeactivateStaff, canEditStaff, canViewStaff } from "@/features/shared/permission/staffmgmt";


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
}
//endregion


//region Store
export class StaffListStore {

    navigate: NavigateFunction;
    routeType: StaffListRouteType;
    sessionStore: SessionStore;

    filterSelectedRoles: Set<number> = new Set();
    filterIsActive: boolean | null = true;
    searchQuery: string = '';
    rolesSearchQuery: string = '';

    currentPage: number = 0;
    pageSize: number = 10;
    staffListState: DataState<PagedRes<StaffListItem>> = DataState.init();
    initLoadStatus: DataState<void> = DataState.init();
    roles: StaffRoleBase[] = [];

    deactivatingStaffMember: StaffListItem | null = null;

    private debouncedLoadUsers: () => void;

    constructor({ navigate, routeType, sessionStore }: StaffListStoreProps) {
        this.navigate = navigate;
        this.routeType = routeType;
        this.sessionStore = sessionStore;


        makeObservable(this, {
            filterSelectedRoles: observable.shallow,
            filterIsActive: observable,
            searchQuery: observable,
            rolesSearchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            staffListState: observable.ref,
            initLoadStatus: observable.ref,
            deactivatingStaffMember: observable.ref,
        });

        this.debouncedLoadUsers = debounce({ callback: () => this.loadUsersList() });
    }

    //region Getters for Permission Based Access
    get staffQueryRes(): PagedRes<StaffListItem> {
        return this.staffListState.value!;
    }

    get staffList() {
        return this.staffListState.value.content;
    }

    get currentActor() {
        return this.sessionStore.adminUser;
    }


    changeRoleFilters(roles: Set<number>) {
        runInAction(() => {
            this.filterSelectedRoles.clear();
            roles.forEach(r => this.filterSelectedRoles.add(r));
            this.currentPage = 0;
        });
        this.loadUsersList();
    }

    changeActiveStatus(status: boolean | null) {
        runInAction(() => {
            this.filterIsActive = status;
            this.currentPage = 0;
        });
        this.loadUsersList();
    }

    changeSearchQuery(searchQuery: string) {
        runInAction(() => {
            this.searchQuery = searchQuery;
            this.currentPage = 0;
        });
        this.debouncedLoadUsers();
    }

    changePageSize(pageSize: number) {
        runInAction(() => {
            this.pageSize = pageSize;
            this.currentPage = 0;
        });
        this.loadUsersList();
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadUsersList();
    }

    get isDoctorsListPage() {
        return this.routeType === StaffListRouteType.DOCTORS;
    }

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
                if (this.isDoctorsListPage) {
                    this.filterSelectedRoles = new Set(rolesRes.map(r => r.roleId));
                }
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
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
            const req: QueryStaffReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.filterIsActive,
                roleIds: this.filterSelectedRoles.size > 0 ? Array.from(this.filterSelectedRoles) : null,
            };
            const res = (await queryStaff(req)).getOrThrow();
            runInAction(() => {
                this.staffListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading users list:", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.staffListState = DataState.error(appError);
            });
        }
    }

    resetAndLoadUsersList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            this.filterIsActive = true;
            this.filterSelectedRoles.clear();
        });
        this.loadUsersList();
    }


    navigateToStaffDetails(id: number): void {
        this.navigate(replaceRouteParams(adminStaffDetailsRoute, { staffId: id.toString() }));
    }


    openDeactivateModal({ staffItem }: { staffItem: StaffListItem; }) {
        runInAction(() => {
            this.deactivatingStaffMember = staffItem;
        });
    }

    closeDeactivateModal() {
        runInAction(() => {
            this.deactivatingStaffMember = null;
        });
    }

    async deactivateStaffMember(id: StaffId, reason: string): Promise<ResEither<AppError, void>> {
        try {
            const res = await deactivateStaffById({
                id: id,
                isActive: false,
                inactivatedReason: reason,
            });
            return ResEither.data(undefined);
        }
        catch (error) {
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
}