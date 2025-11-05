import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { PagedRes } from "@/domain/common/models/paged-res";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { type QueryStaffsReq } from "@/domain/usermgmt/models/query-users-models";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { queryStaffs, updateStaffStatus } from "@/domain/usermgmt/services/staffs-service";
import { adminStaffDetailsRoute } from "@/features/shared/routes/admin-routes";
import { debounce } from "@/features/shared/utils/debounce";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { StaffListRouteType } from "../route-type";
import { ResEither } from "@/core/utils/res-either";
import type { StaffDetails } from "@/domain/usermgmt/models/user-detail";

type StaffListStoreProps = {
    navigate: NavigateFunction;
    routeType: StaffListRouteType;
}


export class StaffListStore {
    navigate: NavigateFunction;
    routeType: StaffListRouteType;

    filterSelectedRoles: Set<number> = new Set();
    filterIsActive: boolean | null = true;
    searchQuery: string = '';
    rolesSearchQuery: string = '';

    currentPage: number = 0;
    pageSize: number = 10;
    staffListState: DataState<PagedRes<StaffListItem>> = DataState.init();
    initLoadStatus: DataState<void> = DataState.init();
    roles: StaffRoleBase[] = [];

    changeStatusModalStaff: StaffListItem | null = null;
    changeStatusIsActivating: boolean = false;


    private debouncedLoadUsers: () => void;

    constructor({ navigate, routeType }: StaffListStoreProps) {
        this.navigate = navigate;
        this.routeType = routeType;
        makeObservable(this, {
            filterSelectedRoles: observable.shallow,
            filterIsActive: observable,
            searchQuery: observable,
            rolesSearchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            staffListState: observable.ref,
            initLoadStatus: observable.ref,

            // Activate and Deactivate Modal
            changeStatusModalStaff: observable.ref,
            changeStatusIsActivating: observable,
        });
        this.debouncedLoadUsers = debounce({ callback: () => this.loadUsersList() });
    }

    get staffQueryRes(): PagedRes<StaffListItem> {
        return this.staffListState.value!;
    }

    get staffList() {
        return this.staffListState.value.content;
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
                types: this.isDoctorsListPage ? [StaffRoleType.DOCTOR.value] : [],
            })).getOrThrow();

            runInAction(() => {
                this.roles = rolesRes;
                this.initLoadStatus = DataState.data(undefined);
                if (this.isDoctorsListPage) {
                    this.filterSelectedRoles = new Set(rolesRes.map(r => r.id));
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
            const req: QueryStaffsReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.filterIsActive,
                roleIds: this.filterSelectedRoles.size > 0 ? Array.from(this.filterSelectedRoles) : null,
            };
            const res = (await queryStaffs(req)).getOrThrow();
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

    navigateToStaffDetails(id: number): void {
        this.navigate(replaceRouteParams(adminStaffDetailsRoute, { staffId: id.toString() }));
    }


    openChangeStatusModal({ staffItem, isActivating }: { staffItem: StaffListItem; isActivating: boolean; }) {
        runInAction(() => {
            this.changeStatusModalStaff = staffItem;
            this.changeStatusIsActivating = isActivating;
        });
    }

    closeChangeStatusModal() {
        runInAction(() => {
            this.changeStatusModalStaff = null;
            this.changeStatusIsActivating = false;
        });
    }


    async toggleStaffIsActiveStatus({ staffId, isActive, reason }: { staffId: number; isActive: boolean; reason: string | null; }): Promise<ResEither<AppError, void>> {
        try {
            const res = await updateStaffStatus({
                id: staffId,
                isActive: isActive,
                inactivatedReason: reason,
            });
            return ResEither.data(undefined);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            return ResEither.error(appError);
        }
    }
}