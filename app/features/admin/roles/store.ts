import { AppError } from "@/core/error/app-error";
import { QueryRolesReq, QueryRolesRes } from "@/domain/usermgmt/models/query-roles-model";
import { queryRoles } from "@/domain/usermgmt/services/roles-services";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";


export class AdminRolesListStore {
    
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    rolesListState: DataState<QueryRolesRes> = DataState.init();
    isUpsertDrawerOpen: boolean = false;
    upsertRoleId: number | null = null;

    private debouncedLoadRoles: () => void;

    constructor() {
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            rolesListState: observable.ref,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            isUpsertDrawerOpen: observable,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,
        });

        this.debouncedLoadRoles = debounce({ callback: () => this.loadRolesList() });
    }

    openUpsertDrawer({ roleId }: { roleId?: number | null } = {}) {
        this.isUpsertDrawerOpen = true;
        this.upsertRoleId = roleId ?? null;
    }

    closeUpsertDrawer(): void {
        this.isUpsertDrawerOpen = false;
    }


    get rolesQueryRes(): QueryRolesRes {
        return this.rolesListState.value!;
    }

    get rolesList() {
        return this.rolesListState.value.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadRoles();
    get rolesList() {
        return this.rolesListState.value.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadRoles();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadRolesList();
    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadRolesList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadRolesList();
    changePage(page: number) {
        this.currentPage = page;
        this.loadRolesList();
    }

    async loadRolesList() {
    async loadRolesList() {
        try {
            runInAction(() => {
                this.rolesListState = DataState.loading();
                this.rolesListState = DataState.loading();
            });
            const req: QueryRolesReq = new QueryRolesReq({
                page: this.currentPage,
            const req: QueryRolesReq = new QueryRolesReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryRoles(req)).getOrThrow();
            runInAction(() => {
                this.rolesListState = DataState.data(res);
                this.rolesListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rolesListState = DataState.error(appError);
                this.rolesListState = DataState.error(appError);
            });
        }
    }

    onClickEditRole(id: number) {
        this.openUpsertDrawer({ roleId: id });
    }

}