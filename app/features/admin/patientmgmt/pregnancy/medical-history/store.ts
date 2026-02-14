import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import type { PatientMedicalHistorySaveReq } from "@/domain/medical-history/models/patient-medical-history";
import { createPatientMedicalHistory } from "@/domain/medical-history/services/medical-history-service";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MedicalHistoryDataStore } from "../../medical-history/data-provider";
import { buildDataProviders } from "../../medical-history/utils";

export const PregnancyMedicalHistoryContext = createContext<PregnancyMedicalHistoryStore | null>(null);
export const usePregnancyMedicalHistoryStore = () => {
    const store = useContext(PregnancyMedicalHistoryContext);
    if (!store) {
        throw new Error("usePregnancyMedicalHistoryStore must be used within PregnancyMedicalHistoryProvider");
    }
    return store;
}

export class PregnancyMedicalHistoryStore {

    patientId: string;
    visitCategory: VisitInternalCategory = VisitInternalCategory.ANC_PNC;
    medicalHistoryDataStore: MedicalHistoryDataStore;
    saveState: DataState<void> = DataState.init();

    constructor({
        patientId,
        medicalHistoryDataStore,
    }: {
        patientId: string;
        medicalHistoryDataStore: MedicalHistoryDataStore;
    }) {
        this.patientId = patientId;
        this.medicalHistoryDataStore = medicalHistoryDataStore;
        this.medicalHistoryDataStore.setDataProvider(buildDataProviders({
            patientId: patientId,
            visitCategory: this.visitCategory,
        }));
        makeObservable(this, {
            saveState: observable.ref,
        });
    }

    async saveAll() {
        try {
            logger.debug("PregnancyMedicalHistoryStore.saveAll() called");
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const medicalHistoryData = this.medicalHistoryDataStore.getData({
                patientId: this.patientId,
                visitType: this.visitCategory.medicalHistoryInternalValue,
                visitId: "0"
            });
            const allMedicalHistoryData: PatientMedicalHistorySaveReq[] = [
                ...medicalHistoryData.pastHistory,
                ...medicalHistoryData.surgicalHistory,
                ...medicalHistoryData.familyHistory,
                ...medicalHistoryData.personalHistory,
                ...medicalHistoryData.drugAllergies,
            ];
            const saveResult = await createPatientMedicalHistory(allMedicalHistoryData);
            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            successToast("Medical history saved successfully");
        }
        catch (e) {
            logger.error("Save All", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, { description: appError.description });
        }
    }

}