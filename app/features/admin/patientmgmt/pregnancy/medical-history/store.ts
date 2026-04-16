import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import type { PatientMedHistoryUpsertReq } from "@/domain/medical-history/models/patient-med-history-upsert";
import { batchUpsertPatientMedHistory } from "@/domain/medical-history/services/patient-med-history-service";
import { upsertPrescriptions } from "@/domain/prescriptions/services/prescription-service";
import type { SessionStore } from "@/features/session/store";
import i18n from "@/i18n/i18n";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { errorToast, successToast, warningToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MedicalHistoryDataStore } from "../../medical-history/store";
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
    visitCategory: VisitInternalCategory = VisitInternalCategory.OBSTETRICS;
    medicalHistoryDataStore: MedicalHistoryDataStore;
    sessionStore: SessionStore;
    saveState: DataState<void> = DataState.init();

    constructor({
        patientId,
        medicalHistoryDataStore,
        sessionStore,
    }: {
        patientId: string;
        medicalHistoryDataStore: MedicalHistoryDataStore;
        sessionStore: SessionStore;
    }) {
        this.patientId = patientId;
        this.medicalHistoryDataStore = medicalHistoryDataStore;
        this.sessionStore = sessionStore;
        this.medicalHistoryDataStore.setDataProvider(buildDataProviders({
            patientId: patientId,
            visitCategory: this.visitCategory,
            visitHeaderId: null,
            previousVisitHeaderId: null,
            visitId: null,
            pregnancyEpisodeId: "1", //TODO:(RKJ) Fix the pregnancy episode id after fixing the patient details store
        }));
        makeObservable(this, {
            saveState: observable.ref,
        });
    }

    async saveAll(): Promise<boolean> {
        const unresolvedVoiceCategories = this.medicalHistoryDataStore.getUnresolvedVoiceCategories();
        if (unresolvedVoiceCategories.length > 0) {
            unresolvedVoiceCategories.forEach(name => {
                warningToast(
                    i18n.t("unresolvedVoiceToast", { ns: medHistoryNamespace, sectionName: name })
                );
            });
            return false;
        }

        const emptyCategories = this.medicalHistoryDataStore.getEmptySelectionCategories();
        if (emptyCategories.length > 0) {
            emptyCategories.forEach(name => {
                warningToast(
                    i18n.t("categoryYesNoItemsToast", { ns: medHistoryNamespace, sectionName: name })
                );
            });
            return false;
        }

        try {
            logger.debug("PregnancyMedicalHistoryStore.saveAll() called");
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const medicalHistoryData = this.medicalHistoryDataStore.getData({
                patientId: this.patientId,
                visitType: this.visitCategory.value,
                visitId: null,
                pregnancyEpisodeId: "1", //TODO:(RKJ) Fix the pregnancy episode id after fixing the patient details store
                doctorId: this.sessionStore.adminUser.userId,
            });
            const allMedicalHistoryData: PatientMedHistoryUpsertReq[] = [
                medicalHistoryData.pastHistory,
                medicalHistoryData.surgicalHistory,
                medicalHistoryData.familyHistory,
                medicalHistoryData.personalHistory,
                medicalHistoryData.drugAllergies,
            ];
            const medicalHistorySaveResult = (await batchUpsertPatientMedHistory(allMedicalHistoryData)).getOrThrow();
            const prescriptionSaveResult = (await upsertPrescriptions({
                prescriptions: medicalHistoryData.currentMedications,
                patientId: this.patientId,
                visitId: "0",
                visitType: this.visitCategory,
            })).getOrThrow();

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            successToast("Medical history saved successfully");
            await this.medicalHistoryDataStore.reloadAll();
            return true;
        }
        catch (e) {
            logger.error("Save All", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, { description: appError.description });
            return false;
        }
    }
}