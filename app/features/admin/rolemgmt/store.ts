import { AppError } from "@/core/error/app-error";
import { Bool3 } from "@/core/utils/bool3";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { QueryRolesReq, RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { queryRoles } from "@/domain/usermgmt/services/roles-services";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { RoleUpsertMode } from "./role-upsert-store";


export class AdminRolesListStore {

    // Search, Filter and Pagination
    searchQuery: string = '';
    filterIsActive: boolean | null = true;
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // List State
    rolesListState: DataState<PagedRes<RoleListItem>> = DataState.init();

    // Upsert State
    upsertModalIsOpen: boolean = false;
    upsertId: number | null = null;
    upsertModalOpenMode: RoleUpsertMode | null = null;

    // Activate/Deactivate State
    activatableModalIsOpen: boolean = false;
    activatableRoleId: number | null = null;
    activatableIsActionActivate: Bool3 = Bool3.NONE;

    private debouncedLoadRoles: () => void;

    constructor() {
        makeObservable(this, {
            // Search, Filter and Pagination
            searchQuery: observable,
            filterIsActive: observable,
            currentPage: observable,
            pageSize: observable,

            // List State
            rolesListState: observable.ref,

            // Upsert State
            upsertModalIsOpen: observable,
            upsertId: observable,
            upsertModalOpenMode: observable,

            // Activate/Deactivate State
            activatableModalIsOpen: observable,
            activatableRoleId: observable,
            activatableIsActionActivate: observable.ref,
        });

        this.debouncedLoadRoles = debounce({ callback: () => this.loadRolesList() });
    }

    get hasSearchOrFilter(): boolean {
        return this.searchQuery.trim() !== '' || this.filterIsActive !== null;
    }

    get rolesPagedRes(): PagedRes<RoleListItem> {
        return this.rolesListState.value!;
    }

    get rolesList() {
        return this.rolesPagedRes.content;
    }

    changeSearchQuery(query: string) {
        runInAction(() => {
            this.searchQuery = query;
            this.currentPage = DEFAULT_PAGE_NUMBER;
        });
        this.debouncedLoadRoles();
    }

    changeIsActive(isActive: boolean | null) {
        runInAction(() => {
            this.filterIsActive = isActive;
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

    async loadRolesList() {
        try {
            runInAction(() => {
                this.rolesListState = DataState.loading();
            });
            const req: QueryRolesReq = {
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                isActive: this.filterIsActive,
            };
            const res = (await queryRoles(req)).getOrThrow();
            runInAction(() => {
                this.rolesListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rolesListState = DataState.error(appError);
            });
        }
    }

    closeUpsertModal(): void {
        this.upsertModalIsOpen = false;
        this.upsertId = null;
        this.upsertModalOpenMode = null;
    }

    openRoleUpsertModal({ roleId, mode }: { roleId?: number, mode?: RoleUpsertMode } = {}): void {
        this.upsertModalIsOpen = true;
        this.upsertId = roleId ?? null;
        this.upsertModalOpenMode = mode ?? (roleId != null ? RoleUpsertMode.EDIT : RoleUpsertMode.CREATE);
    }

    openActivateModal({ roleId, isActionActivate }: { roleId: number, isActionActivate: Bool3 }) {
        this.activatableModalIsOpen = true;
        this.activatableRoleId = roleId;
        this.activatableIsActionActivate = isActionActivate;
    }
}
