import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import type { PatientMedHistoryUpsertReq } from "@/domain/medical-history/models/patient-med-history-upsert";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PrescriptionDataStore } from "../prescription/store";
import { MedicalHistoryTab, type AllMedicalHistoryData, type AllMedicalHistoryDataProvider } from "./models";
import { SharedMedicalHistoryStore } from "./shared-tab/store";

//#region Context and Hooks
export const MedicalHistoryDataContext = createContext<MedicalHistoryDataStore | null>(null);
export const useMedicalHistoryDataStore = () => {
    const store = useContext(MedicalHistoryDataContext);
    if (!store) {
        throw new Error("useMedicalHistoryDataStore must be used within MedicalHistoryDataContext.Provider");
    }
    return store;
}
//#endregion

//#region Helper Functions
export function getCurrentMedicationsEmptyStateKey(visitCategory: VisitInternalCategory): string {
    if (visitCategory === VisitInternalCategory.OBSTETRICS) {
        return "messages.currentPregnancyEmptyState";
    }
    if (visitCategory === VisitInternalCategory.GYNAE) {
        return "messages.currentVisitEmptyState";
    }
    return "dataListLabels.noDataFound";
}
//#endregion

//#region Store
export class MedicalHistoryDataStore {

    visitCategory: VisitInternalCategory;
    isMounted: boolean = false;
    readOnly: boolean = false;
    private _activeTab: MedicalHistoryTab = MedicalHistoryTab.PAST_MEDICAL_HISTORY;

    pastMedicalHistoryStore: SharedMedicalHistoryStore;
    surgicalHistoryStore: SharedMedicalHistoryStore;
    familyHistoryStore: SharedMedicalHistoryStore;
    personalHistoryStore: SharedMedicalHistoryStore;
    drugAllergiesStore: SharedMedicalHistoryStore;
    prescriptionStore: PrescriptionDataStore;

    

    constructor({ visitCategory, readOnly = false }: { visitCategory: VisitInternalCategory; readOnly?: boolean }) {
        this.visitCategory = visitCategory;
        this.readOnly = readOnly;
        this.pastMedicalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.PAST_MEDICAL_HISTORY,
            readOnly: this.readOnly,
        });
        this.surgicalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.SURGICAL_HISTORY,
            readOnly: this.readOnly,
        });
        this.familyHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.FAMILY_HISTORY,
            readOnly: this.readOnly,
        });
        this.personalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.PERSONAL_HISTORY,
            readOnly: this.readOnly,
        });
        this.drugAllergiesStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.DRUG_ALLERGIES,
            readOnly: this.readOnly,
        });
        this.prescriptionStore = new PrescriptionDataStore({
            readOnly: this.readOnly,
        });
        makeObservable<MedicalHistoryDataStore, "_activeTab" | "readOnly">(this, {
            isMounted: observable,
            _activeTab: observable.ref,
            readOnly: observable,
            hasUnsavedChanges: computed,
        });
    }

    mount() {
        runInAction(() => {
            this.isMounted = true;
        });
    }

    unmount() {
        runInAction(() => {
            this.isMounted = false;
        });
    }

    get activeTab() {
        return this._activeTab;
    }


    setActiveTab(tab: MedicalHistoryTab) {
        runInAction(() => {
            this._activeTab = tab;
        });
    }

    getSharedStoreForTab(tab: MedicalHistoryTab): SharedMedicalHistoryStore | null {
        switch (tab) {
            case MedicalHistoryTab.PAST_MEDICAL_HISTORY:
                return this.pastMedicalHistoryStore;
            case MedicalHistoryTab.SURGICAL_HISTORY:
                return this.surgicalHistoryStore;
            case MedicalHistoryTab.FAMILY_HISTORY:
                return this.familyHistoryStore;
            case MedicalHistoryTab.PERSONAL_HISTORY:
                return this.personalHistoryStore;
            case MedicalHistoryTab.DRUG_ALLERGIES:
                return this.drugAllergiesStore;
            case MedicalHistoryTab.CURRENT_MEDICATIONS:
            default:
                return null;
        }
    }

    getActiveSharedStore(): SharedMedicalHistoryStore | null {
        return this.getSharedStoreForTab(this.activeTab);
    }

    setDataProvider(dataProvider: AllMedicalHistoryDataProvider) {
        this.pastMedicalHistoryStore.setDataProvider(dataProvider.pastHistoryProvider);
        this.surgicalHistoryStore.setDataProvider(dataProvider.surgicalHistoryProvider);
        this.familyHistoryStore.setDataProvider(dataProvider.familyHistoryProvider);
        this.personalHistoryStore.setDataProvider(dataProvider.personalHistoryProvider);
        this.drugAllergiesStore.setDataProvider(dataProvider.drugAllergiesProvider);
        this.prescriptionStore.setDataProvider(dataProvider.currentMedicationsProvider);
    }

    get hasUnsavedChanges() {
        if (this.readOnly) {
            return false;
        }

        return this.pastMedicalHistoryStore.hasUnsavedChanges
            || this.surgicalHistoryStore.hasUnsavedChanges
            || this.familyHistoryStore.hasUnsavedChanges
            || this.personalHistoryStore.hasUnsavedChanges
            || this.drugAllergiesStore.hasUnsavedChanges
            || this.prescriptionStore.hasUnsavedChanges;
    }

    getEmptySelectionCategories(): string[] {
        const stores = [
            this.pastMedicalHistoryStore,
            this.surgicalHistoryStore,
            this.familyHistoryStore,
            this.personalHistoryStore,
            this.drugAllergiesStore,
        ];
        return stores
            .filter(s => s.requiresSelectionBeforeLeave)
            .map(s => s.category.label);
    }

    getUnresolvedVoiceCategories(): string[] {
        const stores = [
            this.pastMedicalHistoryStore,
            this.surgicalHistoryStore,
            this.familyHistoryStore,
            this.personalHistoryStore,
            this.drugAllergiesStore,
        ];
        return stores
            .filter(s => s.hasBlockingUnresolvedVoice)
            .map(s => s.category.label);
    }

    getData({ 
        patientId, 
        visitType, 
        visitId, 
        pregnancyEpisodeId,
        doctorId 
    }: {
        patientId: string,
        visitType: string,
        visitId: string | null,
        pregnancyEpisodeId: string | null,
        doctorId: string
    }): AllMedicalHistoryData {
        const buildReq = (store: SharedMedicalHistoryStore): PatientMedHistoryUpsertReq => ({
            patientId: patientId,
            visitCategory: visitType,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: store.category.value,
            items: store.getUpsertItems(),
        });

        const data: AllMedicalHistoryData = {
            pastHistory: buildReq(this.pastMedicalHistoryStore),
            surgicalHistory: buildReq(this.surgicalHistoryStore),
            familyHistory: buildReq(this.familyHistoryStore),
            personalHistory: buildReq(this.personalHistoryStore),
            drugAllergies: buildReq(this.drugAllergiesStore),
            currentMedications: this.prescriptionStore.getData({
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId ?? "",
                visitCategory: visitType,
                isCurrentMedication: true,
            }),
        }
        return data;
    }

    async reloadAll() {
        await Promise.all([
            this.pastMedicalHistoryStore.loadInitData(),
            this.surgicalHistoryStore.loadInitData(),
            this.familyHistoryStore.loadInitData(),
            this.personalHistoryStore.loadInitData(),
            this.drugAllergiesStore.loadInitData(),
            this.prescriptionStore.loadData(),
        ]);
    }

    setReadOnly(value: boolean) {
        runInAction(() => {
            this.readOnly = value;
            this.pastMedicalHistoryStore.readOnly = value;
            this.surgicalHistoryStore.readOnly = value;
            this.familyHistoryStore.readOnly = value;
            this.personalHistoryStore.readOnly = value;
            this.drugAllergiesStore.readOnly = value;
            this.prescriptionStore.readOnly = value;
        });
    }
}
