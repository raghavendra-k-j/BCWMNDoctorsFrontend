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
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { RoleUpsertMode } from "../upsert/store";

//region Context and Hook
// Code Review: COMPLETED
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
// Code Review: COMPLETED
export type UpsertRoleModalState = {
    isOpen: boolean;
    roleId: string | null;
    mode: RoleUpsertMode | null;
}
//endregion

//region Store
// Code Review: COMPLETED
export class RolesListStore {

    // Search, Filter and Pagination
    searchQuery: string = '';
    statusFilter: boolean | null = true;
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // States
    rolesListState: DataState<PagedRes<RoleListItem>> = DataState.init();
    upsertModalState: UpsertRoleModalState | null = null;
    deactivatingRole: RoleListItem | null = null;

    sessionStore: SessionStore;
    readonly t: TFunction;

    private debouncedLoadRoles: DebouncedFn | null = null;

    constructor({ sessionStore, t }: { sessionStore: SessionStore, t: TFunction }) {
        this.sessionStore = sessionStore;
        this.t = t;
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
    }

    //#region Lifecycle
    mount() {
        this.debouncedLoadRoles = debounce({ callback: () => this.loadRolesList() });
        if (this.rolesListState.isInit) {
            this.loadRolesList();
        }
    }

    unmount() {
        this.debouncedLoadRoles?.cancel();
    }
    //#endregion

    //#region Common Getters and Setters
    get rolesRes(): PagedRes<RoleListItem> {
        return this.rolesListState.value!;
    }

    get rolesList() {
        return this.rolesRes.content;
    }

    get actor() {
        return this.sessionStore.adminUser;
    }

    get hasSearchOrFilter(): boolean {
        return this.searchQuery.trim() !== '' || this.statusFilter !== null;
    }

    changeSearchQuery(query: string) {
        this.resetPageAndLoad(() => {
            this.searchQuery = query;
        }, true);
    }

    changeStatusFilter(isActive: boolean | null) {
        this.resetPageAndLoad(() => {
            this.statusFilter = isActive;
        });
    }

    changePageSize(pageSize: number) {
        this.resetPageAndLoad(() => {
            this.pageSize = pageSize;
        });
    }

    changePage(page: number) {
        runInAction(() => {
            this.currentPage = page;
        });
        this.loadRolesList();
    }
    //#endregion

    //#region List Loading
    private resetPageAndLoad(callback: () => void, useDebounce: boolean = false) {
        runInAction(() => {
            callback();
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });

        if (useDebounce) {
            this.debouncedLoadRoles?.();
        } else {
            this.loadRolesList();
        }
    }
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
            const appError = toAppError(error);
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
    //#endregion

    //#region Upsert Modal
    closeUpsertModal(): void {
        runInAction(() => {
            this.upsertModalState = null;
        });
    }

    openRoleUpsertModal({ roleId, mode }: { roleId?: string; mode?: RoleUpsertMode } = {}): void {
        runInAction(() => {
            this.upsertModalState = {
                isOpen: true,
                roleId: roleId ?? null,
                mode: mode ?? (roleId ? RoleUpsertMode.UPDATE : RoleUpsertMode.CREATE),
            };
        });
    }
    //#endregion

    //#region Deactivate Modal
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
            logger.error("Error Deactivating Role", error);
            const appError = toAppError(error);
            return ResEither.error(appError);
        }
    }
    //#endregion
}