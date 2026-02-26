import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ResEither } from "@/core/utils/res-either";
import type { PrescriptionDetails } from "@/domain/prescriptions/models/prescription";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import type { PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription-upsert";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PrescriptionEditable } from "./models";
import { fmtPrescriptionDuration } from "./utils";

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

export interface PrescriptionDataProvider {
    loadPrescriptions: () => Promise<ResEither<AppError, PrescriptionDetails[]>>;
    visitsPrescriptionSummary?: () => Promise<ResEither<AppError, PrescriptionSummary[]>>;
}
//#endregion

//#region Store
//Code Review: COMPLETED
export class PrescriptionDataStore {

    editableList: PrescriptionEditable[] = [];
    editingPrescription: PrescriptionEditable | null = null;
    isUpsertModalOpen: boolean = false;
    loadState: DataState<void> = DataState.init();
    private _dataProvider: PrescriptionDataProvider | null = null;

    constructor() {
        makeObservable(this, {
            editableList: observable.shallow,
            editingPrescription: observable.ref,
            isUpsertModalOpen: observable,
            loadState: observable.ref,
        });
    }

    getData({ doctorId, patientId, visitId, visitType, isCurrentMedication }: { doctorId: string, patientId: string, visitId: string, visitType: string, isCurrentMedication: boolean }): PrescriptionDetailsSaveReq[] {
        const items: PrescriptionDetailsSaveReq[] = [];
        this.editableList.forEach(item => {
            items.push({
                id: item.prescriptionId,
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId,
                visitType: visitType,
                isCurrentMedication: isCurrentMedication,
                medName: item.medicineName,
                dose: item.dose,
                frequency: item.frequency,
                duration: fmtPrescriptionDuration(item.duration, item.durationUnit),
                instructions: item.instructions,
                meanTime: item.intakeTime,
            });
        });
        return items;
    }

    setDataProvider(dataProvider: PrescriptionDataProvider) {
        this._dataProvider = dataProvider;
    }

    setEditModalOpen(prescription: PrescriptionEditable | null) {
        runInAction(() => {
            // Create a deep copy to avoid mutating the item in editableList during editing
            this.editingPrescription = prescription ? this.clonePrescription(prescription) : null;
            this.isUpsertModalOpen = true;
        });
    }

    private clonePrescription(p: PrescriptionEditable): PrescriptionEditable {
        const clone = new PrescriptionEditable();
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

    openAddModal() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = true;
        });
    }

    closeUpsertModal() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = false;
        });
    }

    deletePrescription(prescription: PrescriptionEditable): void {
        runInAction(() => {
            this.editableList = this.editableList.filter(p => p.prescriptionId !== prescription.prescriptionId);
        });
    }

    upsertPrescription(prescription: PrescriptionEditable, isEdit: boolean): void {
        if (isEdit) {
            if (prescription.prescriptionId != null) {
                const index = this.editableList.findIndex(p => p.prescriptionId === prescription.prescriptionId);
                if (index !== -1) {
                    runInAction(() => {
                        this.editableList[index] = prescription;
                    });
                }
            }
        } else {
            runInAction(() => {
                this.editableList.push(prescription);
            });
        }
        this.closeUpsertModal();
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

    async loadData() {
        try {
            runInAction(() => {
                this.loadState = DataState.loading();
            });
            const result = (await this.dataProvider.loadPrescriptions()).getOrThrow();
            runInAction(() => {
                this.editableList = result.map(p => this.toEditable(p));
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

    private toEditable(p: PrescriptionDetails): PrescriptionEditable {
        const editable = new PrescriptionEditable();
        editable.prescriptionId = p.prescriptionId || null;
        editable.medicineName = p.medName;
        editable.dose = p.dose || "";
        editable.frequency = p.frequency || "";
        editable.instructions = p.instructions || "";
        editable.intakeTime = p.meanTime || "";
        if (p.duration) {
            const parts = p.duration.trim().split(/\s+/);
            editable.duration = parts[0] || "";
            editable.durationUnit = parts[1] || "";
        } else {
            editable.duration = "";
            editable.durationUnit = "";
        }
        return editable;
    }
}