import { makeAutoObservable, runInAction } from "mobx";
import type { PrescriptionData } from "../../gynac/presciption/prescription-store";
import { PrescriptionStore } from "../../gynac/presciption/prescription-store";
import { CurrentMedicationService } from "./services";
import { toast } from "sonner";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from '@/core/utils/logger';

export class CurrentMedicationsStore {
    prescriptionStore: PrescriptionStore;
    patientId: string = "";
    visitId: number = 1;
    visitType: string = 'ANC';

    constructor() {
        this.prescriptionStore = new PrescriptionStore();
        makeAutoObservable(this);

        this.prescriptionStore.savePrescriptionModalData = this.savePrescriptionModalDataOverride.bind(this);
    }

    mount(patientId: string, visitId: number = 1, visitType: string = 'ANC') {
        this.patientId = patientId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[CurrentMedicationsStore] Mounting for patient:", {
            patientId,
            visitId,
            visitType
        });
        
        this.loadFromBackend();
    }

    unmount() {
        logger.info("[CurrentMedicationsStore] Unmounting");
        this.prescriptionStore.clearPrescriptions();
    }

    async savePrescriptionModalDataOverride(editingIndex: number | null = null): Promise<boolean> {
        if (!this.prescriptionStore.validatePrescriptionModalForm(editingIndex)) return false;

        runInAction(() => {
            this.prescriptionStore.prescriptionModalSaveState = DataState.loading();
        });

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
                    logger.info("[CurrentMedicationsStore] Updating medication:", id);
                    result = await CurrentMedicationService.update(
                        this.patientId, 
                        id, 
                        payload,
                        this.visitId,
                        this.visitType
                    );
                } else {
                    logger.info("[CurrentMedicationsStore] Creating new medication (from edit without ID)");
                    result = await CurrentMedicationService.create(
                        this.patientId, 
                        payload,
                        this.visitId,
                        this.visitType
                    );
                }
            } else {
                logger.info("[CurrentMedicationsStore] Creating new medication");
                result = await CurrentMedicationService.create(
                    this.patientId, 
                    payload,
                    this.visitId,
                    this.visitType
                );
            }

            if (result.isData()) {
                runInAction(() => {
                    toast.success("Medication saved successfully");
                    this.prescriptionStore.prescriptionModalSaveState = DataState.data(undefined);
                });
                
                await this.loadFromBackend();
                this.prescriptionStore.resetPrescriptionModalFields();
                return true;
            } else {
                throw result.getError() || new Error("API Error");
            }

        } catch (e) {
            const appError = toAppError(e);
            logger.error("[CurrentMedicationsStore] Save failed:", appError.message);
            
            runInAction(() => {
                this.prescriptionStore.prescriptionModalSaveState = DataState.error(appError);
            });
            toast.error("Failed to save medication");
            return false;
        }
    }

    async loadFromBackend() {
        if (!this.patientId) {
            logger.warn("[CurrentMedicationsStore] Cannot load: invalid patientId");
            return;
        }
        
        logger.info("[CurrentMedicationsStore] Loading medications for patient:", this.patientId);
        
        const result = await CurrentMedicationService.getAll(
            this.patientId,
            this.visitId,
            this.visitType
        );
        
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
            
            logger.info("[CurrentMedicationsStore] Loaded medications:", data.length);
            this.prescriptionStore.loadPrescriptions(data);
        } else {
            logger.error("[CurrentMedicationsStore] Failed to load medications:", result.getError().message);
        }
    }
}