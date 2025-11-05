import { AppError } from "@/core/error/app-error";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { QueryRolesReq, RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { queryRoles, updateRoleStatus } from "@/domain/usermgmt/services/roles-services";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";


export class AdminRolesListStore {

    searchQuery: string = '';
    isActive: boolean | null = true;

    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;


    rolesListState: DataState<PagedRes<RoleListItem>> = DataState.init();

    isUpsertDialogOpen: boolean = false;
    upsertRoleId: number | null = null;
    isInEditMode: boolean = false;

    isActivatableDialogOpen: boolean = false;
    activatableRoleId: number | null = null;
    isActivating: boolean = false;

    private debouncedLoadRoles: () => void;

    constructor() {
        makeObservable(this, {
            // Search, Filter and Pagination
            searchQuery: observable,
            isActive: observable,
            currentPage: observable,
            pageSize: observable,

            // List State
            rolesListState: observable.ref,

            // Upsert Dialog
            isUpsertDialogOpen: observable,
            isInEditMode: observable,

            // Activatable Dialog
            isActivatableDialogOpen: observable,

        });

        this.debouncedLoadRoles = debounce({ callback: () => this.loadRolesList() });
    }

    get hasSearchOrFilter(): boolean {
        return this.searchQuery.trim() !== '' || this.isActive !== null;
    }

    openUpsertDialog({ roleId, isEditMode }: { roleId?: number | null, isEditMode?: boolean } = {}) {
        this.isUpsertDialogOpen = true;
        this.upsertRoleId = roleId ?? null;
        // If roleId is null, we're creating (edit mode)
        // If isEditMode is explicitly provided, use that
        // Otherwise default to view mode for existing roles
        if (roleId === null || roleId === undefined) {
            this.isInEditMode = true; // Create mode
        } else if (isEditMode !== undefined) {
            this.isInEditMode = isEditMode;
        } else {
            this.isInEditMode = false; // Default to view mode
        }
    }

    closeUpsertDialog(): void {
        this.isUpsertDialogOpen = false;
        this.isInEditMode = false;
    }

    openActivatableDialog(roleId: number, isActivating: boolean) {
        this.isActivatableDialogOpen = true;
        this.activatableRoleId = roleId;
        this.isActivating = isActivating;
    }

    closeActivatableDialog(): void {
        this.isActivatableDialogOpen = false;
        this.activatableRoleId = null;
        this.isActivating = false;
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
            this.isActive = isActive;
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
                isActive: this.isActive,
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

    onClickViewRole(id: number) {
        this.openUpsertDialog({ roleId: id, isEditMode: false });
    }

    onClickEditRole(id: number) {
        this.openUpsertDialog({ roleId: id, isEditMode: true });
    }

    onClickToggleStatus(id: number, isActive: boolean) {
        this.openActivatableDialog(id, isActive);
    }

    async onToggleRoleStatus(isActive: boolean, reason?: string) {
        const roleId = this.activatableRoleId;
        if (!roleId) return;

        try {
            const result = await updateRoleStatus({
                id: roleId,
                isActive,
                inactivatedReason: reason || null,
            });
            result.getOrThrow();
            // Reload the list to reflect the changes
            this.loadRolesList();
            this.closeActivatableDialog();
        } catch (error) {
            // Handle error - could show a toast or something
            console.error("Failed to toggle role status:", error);
        }
    }

}
