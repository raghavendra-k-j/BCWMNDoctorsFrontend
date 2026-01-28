import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { TFunction } from "i18next";
import type { NavigateFunction } from "react-router";
import { DataState } from "@/ui/utils/data-state";
import { getBranchList, deleteBranch } from "@/domain/branch-management/services/facility-service";
import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";
import { branchView } from "@/features/shared/routes/admin-routes";
import { logger } from "@/core/utils/logger";
import { AppError } from "@/core/error/app-error";
import { toast } from "@/ui/components/toast";

export class BranchListPageStore {
    t: TFunction;
    navigate: NavigateFunction;
    facilityId: string | null = null;

    // Pagination
    currentPage = 1;
    pageSize = 10;
    totalItems = 0;

    branchListState: DataState<FacilityListItem[]> = DataState.init();

    // Delete state
    isDeleteConfirmationOpen: boolean = false;
    deletingBranchId: string | null = null;
    deletingFacilityId: string | null = null;
    isDeleteInProgress: boolean = false;

    constructor({ t, navigate }: { t: TFunction; navigate: NavigateFunction }) {
        this.t = t;
        this.navigate = navigate;

        makeObservable(this, {
            currentPage: observable,
            pageSize: observable,
            totalItems: observable,
            branchListState: observable.ref,
            // delete
            isDeleteConfirmationOpen: observable,
            deletingBranchId: observable,
            deletingFacilityId: observable,
            isDeleteInProgress: observable,
            facilityId: observable,
            changePage: action,
            changePageSize: action,
            openDeleteConfirmation: action,
            closeDeleteConfirmation: action,
        });
    }

    get branches() {
        return this.branchListState.value || [];
    }

    async loadBranches() {
        if (!this.facilityId) return;
        runInAction(() => {
            this.branchListState = DataState.loading();
        });
        const res = await getBranchList(this.facilityId, this.currentPage, this.pageSize);

        runInAction(() => {
            if (res.isError()) {
                this.branchListState = DataState.error(res.getError());
                this.totalItems = 0;
                return;
            }

            const data = res.getData();
            this.branchListState = DataState.data(data.items);
            this.totalItems = data.total;
        });
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadBranches();
    }

    changePageSize(size: number) {
        this.pageSize = size;
        this.currentPage = 1;
        this.loadBranches();
    }

    navigateToView(facilityId: number, branchId: number) {
        this.navigate(branchView(facilityId.toString(), branchId.toString()));
    }

    onClickDelete(facilityId: number, branchId: number) {
        this.openDeleteConfirmation(facilityId.toString(), branchId.toString());
    }

    openDeleteConfirmation(facilityId: string, branchId: string) {
        this.deletingFacilityId = facilityId;
        this.deletingBranchId = branchId;
        this.isDeleteConfirmationOpen = true;
    }

    closeDeleteConfirmation() {
        this.isDeleteConfirmationOpen = false;
        this.deletingBranchId = null;
        this.deletingFacilityId = null;
    }

    async deleteBranchAction() {
        if (!this.deletingBranchId || !this.deletingFacilityId) {
            logger.error("Attempted to delete without deletingBranchId or deletingFacilityId set");
            return;
        }

        try {
            runInAction(() => {
                this.isDeleteInProgress = true;
            });

            const res = await deleteBranch(
                this.deletingFacilityId,
                this.deletingBranchId,
                "Branch deleted by admin"
            );

            if (res.isError()) {
                throw res.getError();
            }

            toast.success("Branch deleted successfully");
            this.closeDeleteConfirmation();
            await this.loadBranches();
        } catch (error) {
            logger.error("Failed to delete branch", error);
            const appError = AppError.fromAny(error);
            toast.error(appError.message, {
                description: appError.description,
            });
        } finally {
            runInAction(() => {
                this.isDeleteInProgress = false;
            });
        }
    }
}

/* Context */
export const BranchListContext = createContext<BranchListPageStore | null>(null);
export const useBranchListStore = () => {
    const store = useContext(BranchListContext);
    if (!store) throw new Error("useBranchListStore must be used within provider");
    return store;
};