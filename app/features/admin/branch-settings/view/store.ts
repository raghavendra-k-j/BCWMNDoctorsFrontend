import { makeAutoObservable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { getBranchById } from "@/domain/branch-management/services/facility-service";
import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";
import { branchUpdate } from "@/features/shared/routes/admin-routes";
import type { NavigateFunction } from "react-router";

export class BranchViewStore {
    facilityId: string = "";
    branchId: string = "";
    branchDetailsState: DataState<FacilityListItem> = DataState.init();
    navigate?: NavigateFunction;

    constructor() {
        makeAutoObservable(this);
    }

    async init(facilityId: string, branchId: string, navigate: NavigateFunction) {
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.navigate = navigate;
        await this.loadBranchDetails();
    }

    async loadBranchDetails() {
        this.branchDetailsState = DataState.loading();
        const result = await getBranchById(this.facilityId, this.branchId);
        runInAction(() => {
            if (result.isData()) {
                this.branchDetailsState = DataState.data(result.getData());
            } else {
                this.branchDetailsState = DataState.error(result.getError());
            }
        });
    }

    navigateToEdit() {
        if (this.navigate) {
            this.navigate(branchUpdate(this.facilityId, this.branchId));
        }
    }
}

export const BranchViewContext = createContext<BranchViewStore | null>(null);

export const useBranchViewStore = () => {
    const store = useContext(BranchViewContext);
    if (!store) {
        throw new Error("useBranchViewStore must be used within a BranchViewContext.Provider");
    }
    return store;
};
