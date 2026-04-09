import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { TranscribeResult } from "@/features/transcribe";
import { errorToast } from "@/ui/components/toast";
import { makeObservable, observable, reaction, runInAction, type IReactionDisposer } from "mobx";
import { createContext, useContext } from "react";
import type { PrescriptionMetaDataStore } from "../metadata-context";
import { PrescriptionEditable } from "../models";
import { applyPrescriptionTranscription, buildPrescriptionPrompt } from "./transcription-util";
import { PrescriptionUpsertFormStore } from "./upsert-form-store";

//#region Context
export const PrescriptionUpsertContext = createContext<PrescriptionUpsertStore | null>(null);

export function usePrescriptionUpsertStore() {
    const context = useContext(PrescriptionUpsertContext);
    if (!context) {
        throw new Error("usePrescriptionUpsertStore must be used within a PrescriptionUpsertContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
export type PrescriptionUpsertStoreProps = {
    existingPrescription: PrescriptionEditable | null,
    metaDataStore: PrescriptionMetaDataStore,
    onSave: (editData: PrescriptionEditable, isEdit: boolean) => void,
    onCommitQueue: (items: PrescriptionEditable[]) => void,
    onClose: () => void,
    onUnsavedChangesChange?: (hasUnsavedChanges: boolean) => void,
}

export enum PrescriptionUpsertMode {
    CREATE = "CREATE",
    EDIT = "EDIT"
}

export enum PrescriptionUpsertAction {
    SAVE = "SAVE",
    SAVE_AND_CONTINUE = "SAVE_AND_CONTINUE",
    CANCEL = "CANCEL"
}

export class PrescriptionUpsertStore {

    readonly metaDataStore: PrescriptionMetaDataStore;
    readonly formStore: PrescriptionUpsertFormStore;
    readonly onClose: () => void;
    readonly onSave: (editData: PrescriptionEditable, isEdit: boolean) => void;
    readonly onCommitQueue: (items: PrescriptionEditable[]) => void;
    readonly onUnsavedChangesChange?: (hasUnsavedChanges: boolean) => void;

    existingPrescription: PrescriptionEditable | null = null;
    mode: PrescriptionUpsertMode = PrescriptionUpsertMode.CREATE;
    selectedQueueIndex: number | null = null;
    prescriptionQueue: PrescriptionEditable[] = [];
    invalidQueueIndexes: Set<number> = new Set();
    queueItemErrors: Map<number, Record<string, string>> = new Map();
    private unsavedChangesDisposer: IReactionDisposer | null = null;

    constructor({ existingPrescription, metaDataStore, onSave, onCommitQueue, onClose, onUnsavedChangesChange }: PrescriptionUpsertStoreProps) {
        this.existingPrescription = existingPrescription;
        this.metaDataStore = metaDataStore;
        this.formStore = new PrescriptionUpsertFormStore(metaDataStore);
        this.onSave = onSave;
        this.onCommitQueue = onCommitQueue;
        this.onClose = onClose;
        this.onUnsavedChangesChange = onUnsavedChangesChange;
        makeObservable(this, {
            mode: observable,
            selectedQueueIndex: observable,
            prescriptionQueue: observable.shallow,
            invalidQueueIndexes: observable,
            queueItemErrors: observable,
        });
    }

    get t() {
        return this.metaDataStore.t;
    }

    mount() {
        this.determineMode();
        this.unsavedChangesDisposer = reaction(
            () => this.hasUnsavedChanges,
            (hasUnsavedChanges) => this.onUnsavedChangesChange?.(hasUnsavedChanges),
            { fireImmediately: true }
        );
    }

    unmount() {
        this.unsavedChangesDisposer?.();
        this.unsavedChangesDisposer = null;
        this.onUnsavedChangesChange?.(false);
    }

    // Determine the mode of the store based on the existing prescription and queue index
    private determineMode() {
        runInAction(() => {
            const editing = this.existingPrescription !== null;
            const editingFromQueue = this.selectedQueueIndex !== null;
            if (editing && !editingFromQueue) {
                this.mode = PrescriptionUpsertMode.EDIT;
                this.formStore.populateForm(this.existingPrescription!);
                this.selectedQueueIndex = null;
            } else {
                this.mode = PrescriptionUpsertMode.CREATE;
                if (editingFromQueue && this.existingPrescription) {
                    this.formStore.populateForm(this.existingPrescription);
                } else {
                    this.formStore.resetForm();
                }
            }
        });
    }

    get isEditingExistingItem() {
        return this.mode === PrescriptionUpsertMode.EDIT && this.existingPrescription !== null;
    }

    get isEditingFromQueue() {
        return this.mode === PrescriptionUpsertMode.CREATE && this.selectedQueueIndex !== null;
    }

    get isAddingNewItem() {
        return this.mode === PrescriptionUpsertMode.CREATE && this.selectedQueueIndex === null;
    }

    get hasUnsavedChanges() {
        return this.formStore.form.hasChanges || this.prescriptionQueue.length > 0;
    }

    // Save prescription based on the action
    async savePrescription(action: PrescriptionUpsertAction): Promise<void> {
        if (action === PrescriptionUpsertAction.CANCEL) {
            this.cancelUpsert();
            return;
        }

        const isFormEmpty = this.formStore.isFormEmpty();
        const hasQueueItems = this.prescriptionQueue.length > 0;
        const isFormValid = isFormEmpty || this.formStore.validateForm();

        // If form is not empty and not valid, stop here
        if (!isFormEmpty && !isFormValid) return;

        try {
            const itemToSave = isFormEmpty ? null : this.buildItemToSave();
            // If adding new item and save and continue, add to queue and reset form
            if (this.isAddingNewItem) {
                if (action === PrescriptionUpsertAction.SAVE_AND_CONTINUE) {
                    if (isFormEmpty) return; // Require valid form for "Add to Queue"
                    this.addToQueue(itemToSave!, null);
                    this.formStore.resetForm();
                    return;
                }
                else if (action === PrescriptionUpsertAction.SAVE) {
                    // "Add All" - commit queue (optionally + current item if valid)
                    if (hasQueueItems) {
                        this.commitAllAndClose(itemToSave, !isFormEmpty);
                    } else {
                        if (isFormEmpty) return; // No queue, require valid form
                        this.onSave(itemToSave!, false);
                    }
                    return;
                }
                throw new Error("Invalid action for adding new item");
            }

            // If editing from queue, update the queue item
            if (this.isEditingFromQueue) {
                if (action === PrescriptionUpsertAction.SAVE_AND_CONTINUE) {
                    if (isFormEmpty) return; // Require valid form for updating queue item
                    this.addToQueue(itemToSave!, this.selectedQueueIndex);
                    this.resetFormState();
                } else if (action === PrescriptionUpsertAction.SAVE) {
                    this.commitAllAndClose(itemToSave, !isFormEmpty);
                }
                else {
                    throw new Error("Invalid action for editing from queue");
                }
            }
            // If editing existing item, update the existing item
            else if (this.isEditingExistingItem) {
                if (isFormEmpty) return; // Require valid form for editing existing
                this.onSave(itemToSave!, true);
            }
            else {
                throw new Error("Invalid mode for saving prescription");
            }
        }
        catch (error) {
            logger.error("Save Prescription", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
    }

    private buildItemToSave(): PrescriptionEditable {
        const isEditMode = this.mode === PrescriptionUpsertMode.EDIT && this.existingPrescription;
        const item = isEditMode ? this.existingPrescription! : new PrescriptionEditable();
        if (!isEditMode) {
            item.prescriptionId = null;
        }
        this.formStore.extractFormData(item);
        return item;
    }

    private resetFormState() {
        runInAction(() => {
            this.formStore.resetForm();
            this.selectedQueueIndex = null;
            this.existingPrescription = null;
        });
    }

    getTranscriptionPrompt() {
        const queue = this.prescriptionQueue
            .filter((_, index) => index !== this.selectedQueueIndex)
            .map((item) => ({
                medicineName: item.medicineName,
                dose: item.dose,
                frequency: item.frequency,
            }));

        return buildPrescriptionPrompt({
            currentForm: {
                medicineName: this.formStore.medicineName.value,
                dose: this.formStore.dose.value,
                frequency: this.formStore.frequency.value,
            },
            queue,
        });
    }

    // Apply prescription transcription
    applyPrescriptionTranscription(transcriptionResult: TranscribeResult) {
        applyPrescriptionTranscription(transcriptionResult, {
            populateFormFromTranscription: (p) => this.formStore.populateFormFromTranscription(p),
            isCreateMode: this.mode === PrescriptionUpsertMode.CREATE,
            addToQueue: (p, i) => this.addToQueue(p, i),
            markQueueItemInvalid: (queueIndex, errors) => this.markQueueItemInvalid(queueIndex, errors),
            clearForm: () => this.clearForm(),
            clearQueue: () => this.clearQueue(),
        });
    }

    //#region Queue
    // Add prescription to queue at the end or update existing item in queue
    // Returns the index of the added/updated item
    addToQueue(prescription: PrescriptionEditable, queueIndex: number | null): number {
        let addedIndex: number;
        runInAction(() => {
            if (queueIndex !== null && queueIndex < this.prescriptionQueue.length) {
                this.prescriptionQueue[queueIndex] = prescription;
                addedIndex = queueIndex;
                // Clear invalid status when item is edited
                this.invalidQueueIndexes.delete(queueIndex);
                this.queueItemErrors.delete(queueIndex);
            } else {
                this.prescriptionQueue.push(prescription);
                addedIndex = this.prescriptionQueue.length - 1;
            }
            this.selectedQueueIndex = null;
        });
        return addedIndex!;
    }

    // Mark a queue item as invalid with its errors
    markQueueItemInvalid(queueIndex: number, errors: Record<string, string>): void {
        runInAction(() => {
            this.invalidQueueIndexes.add(queueIndex);
            this.queueItemErrors.set(queueIndex, errors);
        });
    }

    // Check if a queue item is invalid
    isQueueItemInvalid(index: number): boolean {
        return this.invalidQueueIndexes.has(index);
    }

    // Get errors for a queue item
    getQueueItemErrors(index: number): Record<string, string> | undefined {
        return this.queueItemErrors.get(index);
    }

    // Check if there are any invalid items in the queue
    hasInvalidQueueItems(): boolean {
        return this.invalidQueueIndexes.size > 0;
    }

    // Remove prescription from queue
    removeFromQueue(index: number): void {
        runInAction(() => {
            if (index < 0 || index >= this.prescriptionQueue.length) return;
            this.prescriptionQueue.splice(index, 1);

            // Update invalid indexes (shift down indexes > removed index)
            const newInvalidIndexes = new Set<number>();
            const newQueueItemErrors = new Map<number, Record<string, string>>();
            this.invalidQueueIndexes.forEach((idx) => {
                if (idx < index) {
                    newInvalidIndexes.add(idx);
                    const errors = this.queueItemErrors.get(idx);
                    if (errors) newQueueItemErrors.set(idx, errors);
                } else if (idx > index) {
                    newInvalidIndexes.add(idx - 1);
                    const errors = this.queueItemErrors.get(idx);
                    if (errors) newQueueItemErrors.set(idx - 1, errors);
                }
                // idx === index: remove (don't add to new set)
            });
            this.invalidQueueIndexes = newInvalidIndexes;
            this.queueItemErrors = newQueueItemErrors;

            if (this.selectedQueueIndex === index) {
                this.selectedQueueIndex = null;
                this.existingPrescription = null;
            } else if (this.selectedQueueIndex !== null && this.selectedQueueIndex > index) {
                this.selectedQueueIndex--;
            }
        });
    }

    // Edit prescription from queue
    editFromQueue(index: number): void {
        runInAction(() => {
            const item = this.prescriptionQueue[index];
            if (item) {
                this.selectedQueueIndex = index;
                this.existingPrescription = this.clonePrescription(item);
                this.formStore.populateForm(item);
            }
        });
    }

    // Cancel editing
    cancelEditing() {
        runInAction(() => {
            this.selectedQueueIndex = null;
            this.existingPrescription = null;
            this.formStore.resetForm();
        });
    }

    // Clear all queue items
    clearQueue() {
        runInAction(() => {
            this.prescriptionQueue = [];
            this.invalidQueueIndexes = new Set();
            this.queueItemErrors = new Map();
            // If currently editing from queue, reset form state
            if (this.selectedQueueIndex !== null) {
                this.selectedQueueIndex = null;
                this.existingPrescription = null;
                this.formStore.resetForm();
            }
        });
    }

    // Clear current form
    clearForm() {
        runInAction(() => {
            this.formStore.resetForm();
            // If editing from queue, deselect
            if (this.selectedQueueIndex !== null) {
                this.selectedQueueIndex = null;
                this.existingPrescription = null;
            }
        });
    }

    // Commit all prescriptions in the queue and close the dialog
    private commitAllAndClose(currentItem: PrescriptionEditable | null, includeCurrent: boolean): void {
        // Check for invalid queue items before committing
        if (this.invalidQueueIndexes.size > 0) {
            errorToast(this.t("queue.cannotCommitInvalid"), {
                description: this.t("queue.fixInvalidItems", { count: this.invalidQueueIndexes.size })
            });
            return;
        }

        runInAction(() => {
            let itemsToCommit = [...this.prescriptionQueue];

            // If editing from queue and have current item, replace the queue item instead of appending
            // This prevents duplicates when user clicks "Add All" while editing a queue item
            if (includeCurrent && currentItem) {
                if (this.selectedQueueIndex !== null && this.selectedQueueIndex < itemsToCommit.length) {
                    // Replace the item being edited in the queue with the current form data
                    itemsToCommit[this.selectedQueueIndex] = currentItem;
                } else {
                    // Not editing from queue, just append (normal add new item flow)
                    itemsToCommit.push(currentItem);
                }
            }

            this.prescriptionQueue = [];
            this.invalidQueueIndexes = new Set();
            this.queueItemErrors = new Map();
            this.selectedQueueIndex = null;
            this.existingPrescription = null;
            this.onCommitQueue(itemsToCommit);
        });
        this.onClose();
    }

    // Cancel adding prescription
    cancelUpsert(): void {
        runInAction(() => {
            this.prescriptionQueue = [];
            this.invalidQueueIndexes = new Set();
            this.queueItemErrors = new Map();
            this.selectedQueueIndex = null;
            this.existingPrescription = null;
        });
        this.onClose();
    }

    // Clone prescription
    private clonePrescription(p: PrescriptionEditable): PrescriptionEditable {
        const clone = new PrescriptionEditable();
        clone.tempId = p.tempId;
        clone.prescriptionId = p.prescriptionId;
        clone.medicineName = p.medicineName;
        clone.dose = p.dose;
        clone.frequency = p.frequency;
        return clone;
    }
    //#endregion
}
//#endregion
