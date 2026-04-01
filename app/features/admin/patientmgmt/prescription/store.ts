// Code Review: COMPLETED
import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ResEither } from "@/core/utils/res-either";
import type { PrescriptionDetails } from "@/domain/prescriptions/models/prescription";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import type { PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription-upsert";
import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions } from "@/domain/prescriptions/services/prescription-service";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PrescriptionEditable } from "./models";
import { fmtPrescriptionDuration } from "./upsert/transcription-util";

//#region Context, Hooks and Types
//Code Review: COMPLETED
export const PrescriptionDataContext = createContext<PrescriptionDataStore | null>(null);
export const usePrescriptionDataStore = () => {
    const store = useContext(PrescriptionDataContext);
    if (!store) {
        throw new Error("usePrescriptionDataStore must be used within PrescriptionDataContext.Provider");
    }
    return store;
}
//#endregion

// Data Loader Interface
// Code Review: COMPLETED
export interface PrescriptionDataProvider {
    loadPrescriptions: () => Promise<ResEither<AppError, PrescriptionDetails[]>>;
    visitsPrescriptionSummary?: () => Promise<ResEither<AppError, PrescriptionSummary[]>>;
    loadVisitPrescriptions?: (visitId: string) => Promise<ResEither<AppError, PrescriptionDetails[]>>;
}

//#region Store
// Code Review: COMPLETED
export class PrescriptionDataStore {

    readonly emptyStateMessage: string;
    readOnly: boolean = false;
    editableList: PrescriptionEditable[] = [];
    editingPrescription: PrescriptionEditable | null = null;
    isUpsertModalOpen: boolean = false;
    draftHasUnsavedChanges: boolean = false;
    loadState: DataState<void> = DataState.init();
    private baselineSnapshot: string | null = null;
    private _dataProvider: PrescriptionDataProvider | null = null;

    constructor({ emptyStateMessage, readOnly = false }: { emptyStateMessage?: string; readOnly?: boolean } = {}) {
        this.emptyStateMessage = emptyStateMessage ?? "";
        this.readOnly = readOnly;
        makeObservable(this, {
            readOnly: observable,
            editableList: observable.shallow,
            editingPrescription: observable.ref,
            isUpsertModalOpen: observable,
            draftHasUnsavedChanges: observable,
            loadState: observable.ref,
            hasUnsavedChanges: computed,
            setDraftUnsavedChanges: action,
            closeUpsertModal: action,
            commitQueueItems: action,
            deletePrescription: action,
            upsertPrescription: action,
        });
    }


    mount() {
        if (this.loadState.isInit) {
            this.loadData();
        }
    }

    unmount() {

    }


    get dataProvider() {
        if (!this._dataProvider) {
            throw new Error("Data provider is not set");
        }
        return this._dataProvider;
    }

    get isDataProviderReady() {
        return this._dataProvider !== null;
    }

    get hasUnsavedChanges(): boolean {
        if (this.readOnly || !this.loadState.isLoaded) {
            return false;
        }

        return this.getCurrentSnapshot() !== this.baselineSnapshot || this.draftHasUnsavedChanges;
    }

    // Converts the editable list to the prescription details save request format
    getData({ doctorId, patientId, visitId, visitCategory, isCurrentMedication }: { doctorId: string, patientId: string, visitId: string, visitCategory: string, isCurrentMedication: boolean }): PrescriptionDetailsSaveReq[] {
        const items: PrescriptionDetailsSaveReq[] = [];
        this.editableList.forEach(item => {
            items.push({
                id: item.prescriptionId,
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId,
                visitType: visitCategory,
                isCurrentMedication: isCurrentMedication,
                medName: item.medicineName,
                dose: item.dose,
                frequency: item.frequency,
                duration: fmtPrescriptionDuration(item.duration, item.durationUnit),
                instructions: item.instructions,
                medIntakeTiming: item.intakeTime?.value ?? null,
            });
        });
        return items;
    }

    // Injects the concrete implementation for network orchestration operations.
    setDataProvider(dataProvider: PrescriptionDataProvider) {
        this._dataProvider = dataProvider;
    }

    // Create deep copy of prescription
    private clonePrescription(p: PrescriptionEditable): PrescriptionEditable {
        const clone = new PrescriptionEditable();
        clone.tempId = p.tempId;
        clone.prescriptionId = p.prescriptionId;
        clone.medicineName = p.medicineName;
        clone.dose = p.dose;
        clone.frequency = p.frequency;
        clone.duration = p.duration;
        clone.durationUnit = p.durationUnit;
        clone.intakeTime = p.intakeTime;
        clone.instructions = p.instructions;
        return clone;
    }

    // Opens the add modal with a new prescription
    openAddModal() {
        if (this.readOnly) return;
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = true;
        });
    }

    // Opens the edit modal with the given prescription
    openEditModal(prescription: PrescriptionEditable) {
        if (this.readOnly) return;
        runInAction(() => {
            this.editingPrescription = this.clonePrescription(prescription);
            this.isUpsertModalOpen = true;
        });
    }

    // Closes the upsert modal
    closeUpsertModal() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = false;
            this.draftHasUnsavedChanges = false;
        });
    }

    setDraftUnsavedChanges(value: boolean) {
        runInAction(() => {
            this.draftHasUnsavedChanges = value;
        });
    }

    // Commits items from the queue to the main editable list.
    commitQueueItems(items: PrescriptionEditable[]): void {
        if (this.readOnly) return;
        runInAction(() => {
            items.forEach(item => {
                this.editableList.push(item);
            });
            this.editingPrescription = null;
            this.isUpsertModalOpen = false;
        });
    }


    // Removes the prescription from the editable list
    deletePrescription(prescription: PrescriptionEditable): void {
        if (this.readOnly) return;
        runInAction(() => {
            this.editableList = this.editableList.filter(p => p.tempId !== prescription.tempId);
        });
    }

    // Update or add prescription and closes the modal
    upsertPrescription(prescription: PrescriptionEditable, isEdit: boolean): void {
        if (this.readOnly) return;
        if (isEdit) {
            const index = this.editableList.findIndex(p => p.tempId === prescription.tempId);
            if (index !== -1) {
                runInAction(() => {
                    this.editableList[index] = prescription;
                });
            }
            else {
                logger.error("Prescription not found", prescription);
                throw new Error("Prescription not found");
            }
        } else {
            runInAction(() => {
                this.editableList.push(prescription);
            });
        }
        this.closeUpsertModal();
    }

    // Loads prescriptions from the data provider
    async loadData() {
        try {
            runInAction(() => {
                this.loadState = DataState.loading();
            });
            const result = (await this.dataProvider.loadPrescriptions()).getOrThrow();
            runInAction(() => {
                this.editableList = result.map(p => this.toEditable(p));
                this.baselineSnapshot = this.getCurrentSnapshot();
                this.draftHasUnsavedChanges = false;
                this.loadState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.debug("Error loading prescriptions", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
        }
    }

    // Converts raw API transfer objects into the editable models.
    private toEditable(p: PrescriptionDetails): PrescriptionEditable {
        const editable = new PrescriptionEditable();
        editable.prescriptionId = p.prescriptionId || null;
        editable.medicineName = p.medName;
        editable.dose = p.dose || "";
        editable.frequency = p.frequency || "";
        editable.instructions = p.instructions || "";
        const intakeTimeOptions = getMedicineIntakeTimingOptions();
        editable.intakeTime = intakeTimeOptions.find(opt => opt.value === p.medIntakeTiming) ?? null;
        if (p.duration) {
            const parts = p.duration.trim().split(/\s+/);
            editable.duration = parts[0] || "";
            const unitString = parts[1]?.toLowerCase() || "";
            const durationUnitOptions = getMedicineDurationUnitOptions();
            editable.durationUnit = durationUnitOptions.find(opt => 
                opt.value.toLowerCase() === unitString || 
                opt.label.toLowerCase() === unitString ||
                opt.label.toLowerCase().startsWith(unitString)
            ) ?? null;
        } else {
            editable.duration = "";
            editable.durationUnit = null;
        }
        return editable;
    }

    private getCurrentSnapshot(): string {
        return JSON.stringify(this.editableList.map(item => ({
            prescriptionId: item.prescriptionId,
            tempId: item.tempId,
            medicineName: item.medicineName,
            dose: item.dose,
            frequency: item.frequency,
            duration: item.duration,
            durationUnit: item.durationUnit?.value ?? null,
            intakeTime: item.intakeTime?.value ?? null,
            instructions: item.instructions,
        })));
    }
}
//#endregion
