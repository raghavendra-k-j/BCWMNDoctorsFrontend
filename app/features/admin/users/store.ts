import { AppError } from "@/core/error/app-error";
import { LookupRolesReqSchema } from "@/domain/usermgmt/models/role-mgmt-models";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { AdminUserStatus } from "@/domain/common/models/admin-user-status";
import { QueryStaffsReqSchema } from "@/domain/usermgmt/models/query-users-models";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { queryStaffs } from "@/domain/usermgmt/services/staffs-service";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import type { NavigateFunction } from "react-router";
import type { StaffId } from "@/domain/common/types/staff-id";
import { getUserDetailPath } from "../utils/user-navigation-utils";
import { routeUserDetailById } from "@/features/shared/utils/user-mgmnt-routes";
import { logger } from "@/core/utils/logger";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { adminUserDetailsRoute, adminUsersListRoute } from "@/features/shared/routes/admin-routes";

type AdminUsersListStoreProps = {
    navigate: NavigateFunction;
}


export class AdminUsersListStore {

    navigate: NavigateFunction;
    role: StaffRoleBase | null = null;
    status: AdminUserStatus | null = null;
    searchQuery: string = '';
    rolesSearchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    userListState: DataState<PagedRes<StaffListItem>> = DataState.init();
    rolesLookupState: DataState<PagedRes<StaffRoleBase>> = DataState.init();

    private debouncedLoadUsers: () => void;

    constructor({ navigate }: AdminUsersListStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            role: observable.ref,
            status: observable.ref,
            searchQuery: observable,
            rolesSearchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            userListState: observable.ref,
            rolesLookupState: observable.ref,
            changeRole: action,
            changeStatus: action,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadUsers = debounce({ callback: () => this.loadUsersList() });
    }

    get usersQueryRes(): PagedRes<StaffListItem> {
        return this.userListState.value!;
    }

    get usersList() {
        return this.userListState.value.content;
    }


    get rolesQueryRes(): PagedRes<StaffRoleBase> {
        return this.rolesLookupState.value!;
    }

    get rolesList() {
        return this.rolesLookupState.value.content;
    }


    changeRole(role: StaffRoleBase | null) {
        this.role = role;
        this.currentPage = 1;
        this.loadUsersList();
    }

    changeStatus(status: AdminUserStatus | null) {
        this.status = status;
        this.currentPage = 1;
        this.loadUsersList();
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadUsers();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadUsersList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadUsersList();
    }

    async lookupRoles() {
        try {
            runInAction(() => {
                this.rolesLookupState = DataState.loading();
            });
            const req = LookupRolesReqSchema.parse({
                searchQuery: this.rolesSearchQuery,
            });
            const res = (await lookupRoles(req)).getOrThrow();
            runInAction(() => {
                this.rolesLookupState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rolesLookupState = DataState.error(appError);
            });
        }
    }

    async loadUsersList() {
        try {
            runInAction(() => {
                this.userListState = DataState.loading();
            });
            const req = QueryStaffsReqSchema.parse({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                roleId: this.role ? this.role.id : null,
                status: this.status ? this.status.value : null,
            });
            const res = (await queryStaffs(req)).getOrThrow();
            runInAction(() => {
                this.userListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading users list:", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userListState = DataState.error(appError);
            });
        }
    }

    navigateToUserDetail(id: StaffId): void {
        this.navigate(replaceRouteParams(adminUserDetailsRoute, { userId: id.toString() }));
    }

}