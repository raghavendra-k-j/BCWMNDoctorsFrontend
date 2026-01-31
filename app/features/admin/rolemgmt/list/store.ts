import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { DeactivateEntityReqSchema } from "@/domain/common/models/deactivate-entity-req";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { QueryRolesReq, RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { deactivateRole, queryRoles } from "@/domain/usermgmt/services/roles-services";
import type { SessionStore } from "@/features/session/store";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { RoleUpsertMode } from "../upsert/store";

//region Context and Hook
export const RolesListContext = createContext<RolesListStore | null>(null);
export const useRolesListStore = () => {
    const store = useContext(RolesListContext);
    if (!store) {
        throw new Error("useRolesListStore must be used within a RolesListContext.Provider");
    }
    return store;
};
//endregion


//region Types
export type UpsertRoleModalState = {
    isOpen: boolean;
    roleId: string | null;
    mode: RoleUpsertMode | null;
}
//endregion

//region Store
export class RolesListStore {

    // Search, Filter and Pagination
    searchQuery: string = '';
    statusFilter: boolean | null = true;
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // States
    rolesListState: DataState<PagedRes<RoleListItem>> = DataState.init();
    upsertModalState?: UpsertRoleModalState;
    deactivatingRole: RoleListItem | null = null;

    sessionStore: SessionStore;

    private debouncedLoadRoles: () => void;

    constructor({ sessionStore }: { sessionStore: SessionStore }) {
        this.sessionStore = sessionStore;
        makeObservable(this, {
            // Search, Filter and Pagination
            searchQuery: observable,
            statusFilter: observable,
            currentPage: observable,
            pageSize: observable,

            // State
            rolesListState: observable.ref,
            upsertModalState: observable.ref,
            deactivatingRole: observable.ref,
        });
        this.debouncedLoadRoles = debounce({ callback: () => this.loadRolesList() });
    }

    get rolesRes(): PagedRes<RoleListItem> {
        return this.rolesListState.value!;
    }

    get rolesList() {
        return this.rolesRes.content;
    }

    get currentActor() {
        return this.sessionStore.adminUser;
    }

    //region Pagination, Search and Filter
    get hasSearchOrFilter(): boolean {
        return this.searchQuery.trim() !== '' || this.statusFilter !== null;
    }

    changeSearchQuery(query: string) {
        runInAction(() => {
            this.searchQuery = query;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.debouncedLoadRoles();
    }

    changeStatusFilter(isActive: boolean | null) {
        runInAction(() => {
            this.statusFilter = isActive;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadRolesList();
    }

    changePageSize(pageSize: number) {
        runInAction(() => {
            this.pageSize = pageSize;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.loadRolesList();
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadRolesList();
    }
    //endregion


    //region List Loading
    async loadRolesList() {
        try {
            runInAction(() => {
                this.rolesListState = DataState.loading();
            });
            const req: QueryRolesReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.statusFilter,
                roleTypes: [],
            };
            const res = (await queryRoles(req)).getOrThrow();
            runInAction(() => {
                this.rolesListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Failed to load roles list", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rolesListState = DataState.error(appError);
            });
        }
    }

    async resetAndLoadRolesList() {
        runInAction(() => {
            this.currentPage = DEFAULT_PAGE_NUMBER;
            this.searchQuery = '';
            this.statusFilter = true;
        });
        await this.loadRolesList();
    }

    // region Modals
    closeUpsertModal(): void {
        runInAction(() => {
            this.upsertModalState = undefined;
        });
    }

    openRoleUpsertModal({ roleId }: { roleId?: string } = {}): void {
        runInAction(() => {
            this.upsertModalState = {
                isOpen: true,
                roleId: roleId ?? null,
                mode: roleId ? RoleUpsertMode.UPDATE : RoleUpsertMode.CREATE,
            };
        });
    }

    openDeactivateRoleModal(role: RoleListItem): void {
        runInAction(() => {
            this.deactivatingRole = role;
        });
    }

    closeDeactivateRoleModal(): void {
        runInAction(() => {
            this.deactivatingRole = null;
        });
    }

    async deactivateRole(roleId: string, reason: string): Promise<ResEither<AppError, void>> {
        try {
            const req = DeactivateEntityReqSchema.parse({
                reason: reason,
            });
            await deactivateRole(roleId, req);
            return ResEither.data(undefined);
        }
        catch (error) {
            logger.debug(error);
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
    //endregion
}
