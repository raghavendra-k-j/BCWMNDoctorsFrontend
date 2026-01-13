
import { makeAutoObservable, runInAction } from "mobx";
import type { PrescriptionData } from "../../gynac/presciption/prescription-store";
import { PrescriptionStore } from "../../gynac/presciption/prescription-store";
import { CurrentMedicationService } from "./services";
import { toast } from "sonner";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";

export class CurrentMedicationsStore {
    prescriptionStore: PrescriptionStore;
    patientId: string = "";

    constructor() {
        this.prescriptionStore = new PrescriptionStore();
        makeAutoObservable(this);

        // Override methods on the instance to use our backend logic
        this.prescriptionStore.savePrescriptionModalData = this.savePrescriptionModalDataOverride.bind(this);
  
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

        // Extract data from prescriptionStore fields
        const fields = this.prescriptionStore.prescriptionModalFields;
        const combinedDuration = (fields.durationValue?.value && fields.durationUnit?.value)
            ? `${fields.durationValue.value} ${fields.durationUnit.value}`
            : fields.duration?.value || "";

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
                instructions: m.instructions
            }));
            this.prescriptionStore.loadPrescriptions(data);
        }
    }
}

