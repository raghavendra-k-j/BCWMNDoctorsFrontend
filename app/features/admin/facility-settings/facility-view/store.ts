import { makeAutoObservable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import { getFacilityDetailsById } from "@/domain/facilitymgmt/services/facility-service";

export class FacilityViewStore {
    facilityId: string = "";
    facilityDetailsState: DataState<FacilityDetails> = DataState.init();

    constructor() {
        makeAutoObservable(this);
    }

    async init(facilityId: string) {
        this.facilityId = facilityId;
        await this.loadFacilityDetails();
    }

    async loadFacilityDetails() {
        this.facilityDetailsState = DataState.loading();
        const result = await getFacilityDetailsById(this.facilityId);
        runInAction(() => {
            if (result.isData()) {
                this.facilityDetailsState = DataState.data(result.data!);
            } else {
                this.facilityDetailsState = DataState.error(result.error!);
            }
        });
    }

    navigateToEdit() {
        window.location.href = `/admin/facility-update/${this.facilityId}`;
    }
}

export const FacilityViewContext = createContext<FacilityViewStore | null>(null);

export const useFacilityViewStore = () => {
    const store = useContext(FacilityViewContext);
    if (!store) {
        throw new Error("useFacilityViewStore must be used within a FacilityViewContext.Provider");
    }
    return store;
};
