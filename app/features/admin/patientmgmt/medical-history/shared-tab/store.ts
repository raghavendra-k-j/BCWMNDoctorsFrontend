import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MedicalHistoryCategory } from "../domain/models/medical-history-master";
import { getMedicalHistoryMasterByCategory, getPatientMedicalHistory } from "../domain/services/medical-history-service";
import { prepareEditableData, type MedicalHistoryEditable } from "../medical-history-editable";
import type { MedicalHistoryStore } from "../store";

//#region Context and Hooks
export const SharedMedicalHistoryContext = createContext<SharedMedicalHistoryStore | null>(null);
export function useSharedMedicalHistoryStore() {
    const context = useContext(SharedMedicalHistoryContext);
    if (!context) {
        throw new Error("useSharedMedicalHistoryStore must be used within a SharedMedicalHistoryContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
export class SharedMedicalHistoryStore {

    medicalHistoryStore: MedicalHistoryStore;
    category: MedicalHistoryCategory;
    initDataState: DataState<void> = DataState.init();
    editableData: MedicalHistoryEditable[] = [];

    constructor({ medicalHistoryStore, category }: { medicalHistoryStore: MedicalHistoryStore; category: MedicalHistoryCategory }) {
        this.medicalHistoryStore = medicalHistoryStore;
        this.category = category;
        makeObservable(this, {
            initDataState: observable.ref,
            editableData: observable.ref,
        });
    }

    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        // Cleanup if needed
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const masterData = (await getMedicalHistoryMasterByCategory(this.category)).getOrThrow();
            const patientData = (await getPatientMedicalHistory({
                patientId: this.medicalHistoryStore.patientId,
                visitCategory: this.medicalHistoryStore.visitType,
                medicalHistoryCategory: this.category,
            })).getOrThrow();
            runInAction(() => {
                const editableData = prepareEditableData(masterData, patientData);
                this.editableData = editableData;
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to load master data for past history", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
}
//#endregion
