import { makeAutoObservable, runInAction } from "mobx";
import type { PrescriptionData, PrescriptionRow } from "../../gynac/presciption/prescription-store";
import { PrescriptionStore } from "../../gynac/presciption/prescription-store";
import { CurrentMedicationService } from "./services";
import { toast } from "sonner";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";

export class CurrentMedicationsStore {
    prescriptionStore: PrescriptionStore;
    patientId: string = "";
    isGynacVisit: boolean = false;
    onGynacSync?: (data: PrescriptionData[]) => void;

    constructor() {
        this.prescriptionStore = new PrescriptionStore();
        makeAutoObservable(this);

        // Override methods on the instance to use our backend logic
        this.prescriptionStore.savePrescriptionModalData = this.savePrescriptionModalDataOverride.bind(this);
        this.prescriptionStore.removePrescription = this.removePrescriptionOverride.bind(this);
    }

    mount(patientId: string) {
        this.patientId = patientId;
        this.loadFromBackend();
    }

    unmount() {
        this.prescriptionStore.clearPrescriptions();
    }

    // Custom Save Implementation
    async savePrescriptionModalDataOverride(editingIndex: number | null = null): Promise<boolean> {
        // Use the store's validation logic
        if (!this.prescriptionStore.validatePrescriptionModalForm(editingIndex)) return false;

        runInAction(() => {
            this.prescriptionStore.prescriptionModalSaveState = DataState.loading();
        });

        const fields = this.prescriptionStore.prescriptionModalFields;
        const combinedDuration = (fields.durationValue?.value && fields.durationUnit?.value)
            ? `${fields.durationValue.value} ${fields.durationUnit.value}`
            : fields.duration?.value || "";

        // If Gynac Visit, save locally only
        if (this.isGynacVisit) {
            runInAction(() => {
                const prescriptionRow: PrescriptionRow = {
                    id: editingIndex !== null ? this.prescriptionStore.prescriptionsList[editingIndex].id : null,
                    medicineName: this.prescriptionStore.prescriptionForm.field<string>("medicineName_saved_" + Date.now(), fields.medicineName?.value || ""),
                    dose: this.prescriptionStore.prescriptionForm.field<string>("dose_saved_" + Date.now(), fields.dose?.value || ""),
                    medIntakeTiming: this.prescriptionStore.prescriptionForm.field<string>("medIntakeTiming_saved_" + Date.now(), fields.medIntakeTiming?.value || ""),
                    frequency: this.prescriptionStore.prescriptionForm.field<string>("frequency_saved_" + Date.now(), fields.frequency?.value || ""),
                    duration: this.prescriptionStore.prescriptionForm.field<string>("duration_saved_" + Date.now(), combinedDuration),
                    durationValue: this.prescriptionStore.prescriptionForm.field<string>("durationValue_saved_" + Date.now(), fields.durationValue?.value || ""),
                    durationUnit: this.prescriptionStore.prescriptionForm.field<string>("durationUnit_saved_" + Date.now(), fields.durationUnit?.value || "days"),
                    route: this.prescriptionStore.prescriptionForm.field<string>("route_saved_" + Date.now(), fields.route?.value || ""),
                    instructions: this.prescriptionStore.prescriptionForm.field<string>("instructions_saved_" + Date.now(), fields.instructions?.value || ""),
                    isCurrentMedication: true
                };

                if (editingIndex !== null && editingIndex >= 0) {
                    this.prescriptionStore.prescriptionsList[editingIndex] = prescriptionRow;
                } else {
                    this.prescriptionStore.prescriptionsList.push(prescriptionRow);
                }

                this.prescriptionStore.prescriptionModalSaveState = DataState.data(undefined);
                this.prescriptionStore.resetPrescriptionModalFields();
                toast.success("Medication added to visit locally");

                // Notify sync
                if (this.onGynacSync) {
                    this.onGynacSync(this.prescriptionStore.getPrescriptionsForAPI(this.patientId));
                }
            });
            return true;
        }

        // Original Backend Save Logic
        const payload = {
            medicineName: fields.medicineName?.value || "",
            dose: fields.dose?.value || "",
            medIntakeTiming: fields.medIntakeTiming?.value || "",
            frequency: fields.frequency?.value || "",
            duration: combinedDuration,
            instructions: fields.instructions?.value || ""
        };

        try {
            let result;
            if (editingIndex !== null && editingIndex >= 0) {
                const id = this.prescriptionStore.prescriptionsList[editingIndex].id;
                if (id) {
                    result = await CurrentMedicationService.update(this.patientId, id, payload);
                } else {
                    result = await CurrentMedicationService.create(this.patientId, payload);
                }
            } else {
                result = await CurrentMedicationService.create(this.patientId, payload);
            }

            if (result.isData()) {
                runInAction(() => {
                    toast.success("Saved successfully");
                    this.prescriptionStore.prescriptionModalSaveState = DataState.data(undefined);
                });
                // Reload list 
                await this.loadFromBackend();

                this.prescriptionStore.resetPrescriptionModalFields();
                return true;
            } else {
                throw result.getError() || new Error("API Error");
            }

        } catch (e) {
            const appError = toAppError(e);
            runInAction(() => {
                this.prescriptionStore.prescriptionModalSaveState = DataState.error(appError);
            });
            toast.error("Failed to save");
            return false;
        }
    }



    async removePrescriptionOverride(index: number) {
        if (index >= 0 && index < this.prescriptionStore.prescriptionsList.length) {
            runInAction(() => {
                this.prescriptionStore.prescriptionsList.splice(index, 1);
                toast.success("Medication removed locally");

                if (this.isGynacVisit && this.onGynacSync) {
                    this.onGynacSync(this.prescriptionStore.getPrescriptionsForAPI(this.patientId));
                }
            });
            // Note: In non-Gynac mode, this current implementation only deletes locally 
            // as the service doesn't have a delete method yet.
        }
    }

    async loadFromBackend() {
        if (!this.patientId) return;
        const result = await CurrentMedicationService.getAll(this.patientId);
        if (result.isData()) {
            const list = result.getData();
            const data: PrescriptionData[] = list.map(m => ({
                id: m.id,
                medName: m.medicineName,
                dose: m.dose,
                medIntakeTiming: m.medIntakeTiming,
                frequency: m.frequency,
                duration: m.duration,
                instructions: m.instructions,
                isCurrentMedication: true
            }));
            this.prescriptionStore.loadPrescriptions(data);

            if (this.isGynacVisit && this.onGynacSync) {
                this.onGynacSync(this.prescriptionStore.getPrescriptionsForAPI(this.patientId));
            }
        }
    }
}

