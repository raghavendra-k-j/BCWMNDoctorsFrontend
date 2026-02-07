import { makeAutoObservable, runInAction } from "mobx";
import type { PrescriptionData, PrescriptionRow } from "../../gynac/presciption/prescription-store";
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
    
    // ✅ CRITICAL: Store IDs separately - PrescriptionStore might not preserve them
    private medicationIdsMap: Map<number, number> = new Map(); // index -> presscriptionId
    isGynacVisit: boolean = false;
    onGynacSync?: (data: PrescriptionData[]) => void;

    constructor() {
        this.prescriptionStore = new PrescriptionStore();
        makeAutoObservable(this);

        this.prescriptionStore.savePrescriptionModalData = this.savePrescriptionModalDataOverride.bind(this);
        this.prescriptionStore.removePrescription = this.removePrescriptionOverride.bind(this);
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
        this.medicationIdsMap.clear();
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
            
            logger.info("[CurrentMedicationsStore] ========================================");
            logger.info("[CurrentMedicationsStore] SAVE OPERATION START");
            logger.info("[CurrentMedicationsStore] editingIndex:", editingIndex);
            logger.info("[CurrentMedicationsStore] ID Map contents:", Object.fromEntries(this.medicationIdsMap));
            
            // ✅ CRITICAL FIX: Always check our backup ID map first
            if (editingIndex !== null && editingIndex >= 0) {
                // ✅ Get ID from our reliable backup map
                const medicationId = this.medicationIdsMap.get(editingIndex);
                
                logger.info("[CurrentMedicationsStore] Looking up ID for index", editingIndex);
                logger.info("[CurrentMedicationsStore] Found ID in map:", medicationId);
                
                // Also check prescription object (might work sometimes)
                const prescription = this.prescriptionStore.prescriptionsList[editingIndex];
                const prescriptionId = prescription?.id;
                
                logger.info("[CurrentMedicationsStore] Prescription object ID:", prescriptionId);
                logger.info("[CurrentMedicationsStore] Prescription object:", prescription);
                
                // ✅ Use whichever ID is valid, prefer map
                const finalId = medicationId || prescriptionId;
                
                if (finalId && finalId > 0) {
                    logger.info("[CurrentMedicationsStore] ✅ UPDATE MODE");
                    logger.info("[CurrentMedicationsStore] Using ID:", finalId);
                    logger.info("[CurrentMedicationsStore] Payload:", payload);
                    
                    result = await CurrentMedicationService.update(
                        this.patientId, 
                        finalId, 
                        payload,
                        this.visitId,
                        this.visitType
                    );
                } else {
                    logger.error("[CurrentMedicationsStore] ❌ CRITICAL: ID NOT FOUND!");
                    logger.error("[CurrentMedicationsStore] editingIndex:", editingIndex);
                    logger.error("[CurrentMedicationsStore] medicationId from map:", medicationId);
                    logger.error("[CurrentMedicationsStore] prescriptionId from object:", prescriptionId);
                    logger.error("[CurrentMedicationsStore] Full map:", Object.fromEntries(this.medicationIdsMap));
                    logger.error("[CurrentMedicationsStore] Falling back to CREATE (this will create duplicate!)");
                    
                    result = await CurrentMedicationService.create(
                        this.patientId, 
                        payload,
                        this.visitId,
                        this.visitType
                    );
                }
            } else {
                logger.info("[CurrentMedicationsStore] ✅ CREATE MODE - New medication");
                result = await CurrentMedicationService.create(
                    this.patientId, 
                    payload,
                    this.visitId,
                    this.visitType
                );
            }

            logger.info("[CurrentMedicationsStore] SAVE OPERATION END");
            logger.info("[CurrentMedicationsStore] ========================================");

            if (result.isData()) {
                runInAction(() => {
                    toast.success("Medication saved successfully");
                    this.prescriptionStore.prescriptionModalSaveState = DataState.data(undefined);
                });
                
                // ✅ Reload to refresh the ID map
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
        if (!this.patientId) {
            logger.warn("[CurrentMedicationsStore] Cannot load: invalid patientId");
            return;
        }
        
        logger.info("[CurrentMedicationsStore] ========================================");
        logger.info("[CurrentMedicationsStore] LOADING FROM BACKEND");
        logger.info("[CurrentMedicationsStore] Patient ID:", this.patientId);
        
        const result = await CurrentMedicationService.getAll(
            this.patientId,
            this.visitId,
            this.visitType
        );
        
        if (result.isData()) {
            const medications = result.getData();
            
            logger.info("[CurrentMedicationsStore] Received", medications.length, "medications from backend");
            
            // ✅ CRITICAL: Clear and rebuild ID map
            this.medicationIdsMap.clear();
            
            // ✅ Log each medication and build ID map
            medications.forEach((med, index) => {
                logger.info(`[CurrentMedicationsStore] [${index}] presscriptionId: ${med.id}, name: ${med.medicineName}`);
                
                // ✅ Store in our reliable ID map
                if (med.id && med.id > 0) {
                    this.medicationIdsMap.set(index, med.id);
                } else {
                    logger.error(`[CurrentMedicationsStore] ⚠️ Medication at index ${index} has invalid ID:`, med.id);
                }
            });
            
            logger.info("[CurrentMedicationsStore] Built ID map:", Object.fromEntries(this.medicationIdsMap));
            
            // ✅ Map to PrescriptionData format
            const prescriptionData: PrescriptionData[] = medications.map(med => ({
                id: med.id,  // Try to pass it through (might work)
                medName: med.medicineName,
                dose: med.dose,
                medIntakeTiming: med.medIntakeTiming,
                frequency: med.frequency,
                duration: med.duration,
                instructions: med.instructions,
                isCurrentMedication: true
            }));
            
            logger.info("[CurrentMedicationsStore] Mapped prescription data:");
            prescriptionData.forEach((data, idx) => {
                logger.info(`  [${idx}] id: ${data.id}, medName: ${data.medName}`);
            });
            
            // ✅ Load into PrescriptionStore
            this.prescriptionStore.loadPrescriptions(prescriptionData);
            
            // ✅ Verify what actually got loaded
            logger.info("[CurrentMedicationsStore] After loadPrescriptions, store contains:");
            this.prescriptionStore.prescriptionsList.forEach((p, idx) => {
                // logger.info(`  [${idx}] id: ${p.id}, medName: ${p.medName}`);
            });
            
            logger.info("[CurrentMedicationsStore] LOADING COMPLETE");
            logger.info("[CurrentMedicationsStore] ========================================");
        } else {
            logger.error("[CurrentMedicationsStore] Failed to load medications:", result.getError().message);
        }
    }
}