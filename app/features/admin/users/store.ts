import { AppError } from "@/core/error/app-error";
import { RolesLookupReq, RolesLookupRes } from "@/domain/common/models/roles-lookup-models";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { QueryUsersReq, QueryUsersRes } from "@/domain/usermgmt/models/query-users-models";
import { queryUsers } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";

export class AdminUsersListStore {

    role: RoleLookupItem | null = null;
    searchQuery: string = '';
    rolesSearchQuery: string = '';
    currentPage: number = 0;
    pageSize: number = 10;
    userListState: DataState<QueryUsersRes> = DataState.init();
    rolesLookupState: DataState<RolesLookupRes> = DataState.init();


    constructor() {
        makeObservable(this, {
            role: observable.ref,
            searchQuery: observable,
            rolesSearchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            userListState: observable.ref,
            rolesLookupState: observable.ref,
            changeRole: action,
        });
    }

    get usersQueryRes(): QueryUsersRes {
        return this.userListState.value!;
    }

    get usersList() {
        return this.userListState.value.items;
    }


    get rolesQueryRes() {
        return this.rolesLookupState.value!;
    }


    changeRole(role: RoleLookupItem | null) {
        this.role = role;
    }

    async lookupRoles() {
        try {
            runInAction(() => {
                this.userListState = DataState.loading();
            });
            const req = new RolesLookupReq({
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
            const req: QueryUsersReq = new QueryUsersReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryUsers(req)).getOrThrow();
            runInAction(() => {
                this.userListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userListState = DataState.error(appError);
            });
        }
    }
}