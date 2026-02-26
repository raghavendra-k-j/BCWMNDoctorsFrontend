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

/**
 * Provides access to the centralized prescription state from any child component.
 * Throws a runtime error if accessed outside the provider boundary to fail fast.
 */
export const usePrescriptionDataStore = () => {
    const store = useContext(PrescriptionDataContext);
    if (!store) {
        throw new Error("usePrescriptionDataStore must be used within PrescriptionDataContext.Provider");
    }
    return store;
}
//#endregion


export interface PrescriptionDataProvider {
    /**
     * Fetches the complete set of historically active prescriptions for the context.
     * Determines initial UI populate sequence upon component mount.
     */
    loadPrescriptions: () => Promise<ResEither<AppError, PrescriptionDetails[]>>;
    /**
     * Retrieves aggregated prescription statistics bound to specific visit contexts.
     * Operates optionally for views requiring only high-level summary metadata.
     */
    visitsPrescriptionSummary?: () => Promise<ResEither<AppError, PrescriptionSummary[]>>;
}

//#region Store
/**
     * Manages global state for prescription data across the patient visit workflow.
     * Coordinates data fetching, modal visibility, and local optimistic updates.
     */
export class PrescriptionDataStore {

    editableList: PrescriptionEditable[] = [];
    editingPrescription: PrescriptionEditable | null = null;
    isUpsertModalOpen: boolean = false;
    loadState: DataState<void> = DataState.init();
    private _dataProvider: PrescriptionDataProvider | null = null;

    /**
     * Initializes MobX reactivity tracking for core data collections and UI flags.
     * Employs shallow references for lists to optimize re-render cycles.
     */
    constructor() {
        makeObservable(this, {
            editableList: observable.shallow,
            editingPrescription: observable.ref,
            isUpsertModalOpen: observable,
            loadState: observable.ref,
        });
    }

    /**
     * Transforms the local editable list back into the persistence-ready API schema.
     * Injects the required ambient identifiers (visit, patient) into each record.
     */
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

    /**
     * Injects the concrete implementation for network orchestration operations.
     * Enables abstraction between UI state logic and API transmission protocols.
     */
    setDataProvider(dataProvider: PrescriptionDataProvider) {
        this._dataProvider = dataProvider;
    }

    /**
     * Triggers the modification workflow by surfacing the targeted item in the modal.
     * Employs defensive cloning to prevent uncommitted changes from leaking into the grid.
     */
    setEditModalOpen(prescription: PrescriptionEditable | null) {
        runInAction(() => {
            // Create a deep copy to avoid mutating the item in editableList during editing
            this.editingPrescription = prescription ? this.clonePrescription(prescription) : null;
            this.isUpsertModalOpen = true;
        });
    }

    /**
     * Duplicates a prescription record to establish a scratchpad for isolated edits.
     * Protects the source of truth array from intermediary transient states.
     */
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

    /**
     * Initiates the creation workflow by exposing a blank entry form.
     * Resets the active editing context to nullify previous residual state.
     */
    openAddModal() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = true;
        });
    }

    /**
     * Dismisses the interactive data entry dialog without committing changes.
     * Restores UI to the resting data grid overview state.
     */
    closeUpsertModal() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = false;
        });
    }

    /**
     * Removes a targeted prescription from the local tracking array immediately.
     * Provides an optimistic delete mechanism prior to bulk persistence.
     */
    deletePrescription(prescription: PrescriptionEditable): void {
        runInAction(() => {
            this.editableList = this.editableList.filter(p => p.prescriptionId !== prescription.prescriptionId);
        });
    }

    /**
     * Commits the scratchpad data back into the primary collection array.
     * Handles both appending new entries and updating existing targeted records.
     */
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

    /**
     * Safely accesses the injected dependency for server interactions.
     * Prevents operations from initiating if the provider pipeline is unconfigured.
     */
    get dataProvider() {
        if (!this._dataProvider) {
            throw new Error("Data provider is not set");
        }
        return this._dataProvider;
    }

    /**
     * Verifies if the network abstraction layer has been correctly supplied to the store.
     * Guards component rendering logic dependent on external fetching.
     */
    get isDataProviderReady() {
        return this._dataProvider !== null;
    }

    /**
     * Executes the primary remote data pull sequence to populate the grid.
     * Orchestrates loading indicators and error boundary states during network transit.
     */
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

    /**
     * Converts raw API transfer objects into the specialized local editing models.
     * Parses compound strings into separate constituent UI fields for editing.
     */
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