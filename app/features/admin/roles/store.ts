import { AppError } from "@/core/error/app-error";
import { QueryRolesReq, QueryRolesRes } from "@/domain/usermgmt/models/query-roles-model";
import { queryRoles } from "@/domain/usermgmt/services/roles-services";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

export class AdminRolesStore {

    onClickCreateRole() {
        throw new Error("Method not implemented.");
    }
    
    page: number = 1;
    pageSize: number = 10;
    searchQuery: string = "";
    rolesLoadState: DataState<QueryRolesRes> = DataState.init();

    constructor() {
        makeObservable(this, {
            rolesLoadState: observable.ref,
            page: observable,
            pageSize: observable,
            searchQuery: observable,
        });
    }

    get data() {
        return this.rolesLoadState.value!;
    }

    get pageInfo() {
        return this.data.pageInfo;
    }

    changePage(newPage: number) {
        this.page = newPage;
    }

    onSearchQueryChanged(text: string): void {
        this.searchQuery = text;
    }

    async loadRoles() {
        try {
            runInAction(() => {
                this.rolesLoadState = DataState.loading();
            });
            const req = new QueryRolesReq({
                page: this.page,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryRoles(req)).getOrThrow();
            runInAction(() => {
                this.rolesLoadState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rolesLoadState = DataState.error(appError);
            });
        }
    }

}