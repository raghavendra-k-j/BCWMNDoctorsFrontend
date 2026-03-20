import { makeAutoObservable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PatientOverviewService } from "./overview-services";
import { type PatientOverviewResponse } from "./overview-model";
import { AppError } from "@/core/error/app-error";

//region Context and Hook
export const PatientOverviewContext = createContext<PatientOverviewStore | null>(null);
export const usePatientOverviewStore = () => {
    const store = useContext(PatientOverviewContext);
    if (!store) {
        throw new Error("usePatientOverviewStore must be used within a PatientOverviewContext.Provider");
    }
    return store;
};
//endregion

//region Store
export class PatientOverviewStore {
    overviewData: PatientOverviewResponse | null = null;
    isLoading = false;
    error: AppError | null = null;

    constructor() {
        makeAutoObservable(this);
    }

    async fetchOverview(patientId: string) {
        this.isLoading = true;
        this.error = null;

        const res = await PatientOverviewService.getPatientOverview(patientId);

        runInAction(() => {
            if (res.isError()) {
                this.error = res.getError();
                this.isLoading = false;
            } else {
                this.overviewData = res.getData();
                this.isLoading = false;
            }
        });
    }

    get obstetricHistory() {
        return this.overviewData?.obstetricHistory || [];
    }
}
//endregion