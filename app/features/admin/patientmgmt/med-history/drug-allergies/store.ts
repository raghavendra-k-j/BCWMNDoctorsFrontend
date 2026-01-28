import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    DrugAllergiesService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/drug-allergies-service';

export interface AllergyEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    allergen: string;
    type: "yesno";
    status: "No" | "Yes";
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
}

export interface SavedDrugAllergies {
    id: string;
    date: Date;
    hasDrugAllergies: boolean;
    allergies: AllergyEntry[];
}

export class DrugAllergiesStore {
    hasDrugAllergies: boolean | null = null;
    allergies: AllergyEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedDrugAllergies[] = [];
    isSaving: boolean = false;
    newAllergenName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    
    patientId: string | number = ""; // ✅ Changed to string with empty default
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Drug';
    
    editingRecordId: string | null = null;
    
    private noDrugAllergiesEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasDrugAllergies: observable,
            allergies: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newAllergenName: observable,
            duplicateError: observable,
            isLoading: observable,
            loadError: observable,
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
            setHasDrugAllergies: action,
            updateAllergyStatus: action,
            updateAllergyNotes: action,
            updateAllergyIsRisk: action,
            updateAllergyPlanOfManagement: action,
            setActiveTab: action,
            saveDrugAllergies: action,
            setNewAllergenName: action,
            addCustomAllergen: action,
            clearForm: action,
            loadRecordForEditing: action,
        });
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const result = await DrugAllergiesService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeAllergiesFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[DrugAllergiesStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeAllergiesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noDrugAllergiesEntry = masterData.find(
            item => item.name.toLowerCase() === "no drug allergies" || 
                    item.name.toLowerCase() === "no known drug allergies"
        ) || null;

        const actualAllergies = masterData.filter(
            item => item.name.toLowerCase() !== "no drug allergies" && 
                    item.name.toLowerCase() !== "no known drug allergies"
        );

        const sortedData = [...actualAllergies].sort((a, b) => a.displayOrder - b.displayOrder);

        this.allergies = sortedData.map(item => ({
            medicalHistoryMasterId: item.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            allergen: item.name,
            type: "yesno",
            status: "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: item.displayOrder
        }));

        logger.debug("[DrugAllergiesStore] Initialized allergies from API:", this.allergies);
    }

    async loadPatientData() {
        // ✅ Updated validation to check for empty string
        if (!this.patientId || this.patientId === "") {
            logger.warn("[DrugAllergiesStore] Cannot load patient data: invalid patientId");
            return;
        }

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await DrugAllergiesService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                if (patientData.length > 0) {
                    const recordsMap = new Map<number, any[]>();
                    
                    patientData.forEach(item => {
                        if (!recordsMap.has(item.medicalHistoryDataId)) {
                            recordsMap.set(item.medicalHistoryDataId, []);
                        }
                        recordsMap.get(item.medicalHistoryDataId)!.push(item);
                    });
                    
                    this.savedRecords = Array.from(recordsMap.entries()).map(([id, items]) => {
                        const firstItem = items[0];
                        
                        return {
                            id: id.toString(),
                            date: new Date(firstItem.updatedAt || firstItem.createdAt || new Date()),
                            hasDrugAllergies: true,
                            allergies: items
                                .filter(item => item.medicalHistoryMasterId !== this.noDrugAllergiesEntry?.medicalHistoryMasterId)
                                .map(item => {
                                    const masterItem = this.allergies.find(
                                        a => a.medicalHistoryMasterId === item.medicalHistoryMasterId
                                    );

                                    return {
                                        medicalHistoryMasterId: item.medicalHistoryMasterId,
                                        medicalHistoryDataId: item.medicalHistoryDataId,
                                        allergen: masterItem?.allergen || "Unknown",
                                        type: "yesno" as const,
                                        status: item.meddSelectedOption === "Yes" ? "Yes" : "No" as "Yes" | "No",
                                        notes: item.meddNotes,
                                        isRisk: item.meddIsRisk ? "Yes" : "No" as "Yes" | "No",
                                        planOfManagement: item.meddPlanOfManagement,
                                        displayOrder: masterItem?.displayOrder || 999
                                    };
                                })
                        };
                    });
                    
                    logger.info("[DrugAllergiesStore] Loaded patient data from backend:", this.savedRecords.length, "records");
                } else {
                    logger.info("[DrugAllergiesStore] No patient data found in backend");
                }
            } else {
                logger.warn("[DrugAllergiesStore] Failed to load patient data:", result.getError().message);
                logger.info("[DrugAllergiesStore] Keeping existing records:", this.savedRecords.length);
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedDrugAllergies) {
        this.editingRecordId = record.id;
        this.hasDrugAllergies = record.hasDrugAllergies;
        
        this.allergies.forEach(allergy => {
            allergy.status = "No";
            allergy.notes = "";
            allergy.isRisk = "No";
            allergy.planOfManagement = "";
            allergy.medicalHistoryDataId = undefined;
        });

        record.allergies.forEach(savedAllergy => {
            const allergyIndex = this.allergies.findIndex(
                a => a.medicalHistoryMasterId === savedAllergy.medicalHistoryMasterId
            );
            
            if (allergyIndex !== -1) {
                this.allergies[allergyIndex] = { ...savedAllergy };
            } else {
                this.allergies.push({ ...savedAllergy });
            }
        });

        this.activeTab = "ADD";
        
        logger.debug("[DrugAllergiesStore] Loaded record for editing:", record.id);
    }

    setHasDrugAllergies(value: boolean) {
        this.hasDrugAllergies = value;
        
        if (value === false) {
            this.allergies.forEach(allergy => {
                allergy.status = "No";
                allergy.notes = "";
                allergy.isRisk = "No";
                allergy.planOfManagement = "";
                allergy.medicalHistoryDataId = undefined;
            });
            
            this.newAllergenName = "";
            this.duplicateError = "";
        }
    }

    updateAllergyStatus(index: number, status: "No" | "Yes") {
        this.allergies[index].status = status;
        
        if (status === "No") {
            this.allergies[index].notes = "";
            this.allergies[index].isRisk = "No";
            this.allergies[index].planOfManagement = "";
        }
    }

    updateAllergyNotes(index: number, value: string) {
        this.allergies[index].notes = value;
    }

    updateAllergyIsRisk(index: number, risk: "Yes" | "No") {
        this.allergies[index].isRisk = risk;
    }

    updateAllergyPlanOfManagement(index: number, value: string) {
        this.allergies[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    async saveDrugAllergies() {
        this.isSaving = true;

        try {
            const activeAllergies = this.allergies.filter(a => a.status === "Yes");

            if (activeAllergies.length === 0 && this.hasDrugAllergies !== false) {
                logger.warn("[DrugAllergiesStore] No active allergies to save");
                runInAction(() => {
                    this.loadError = "Please select at least one allergy or mark 'No Drug Allergies'";
                });
                return false;
            }

            const isEditing = this.editingRecordId !== null;
            
            const backendPayload: MedicalHistoryDataPayload[] = activeAllergies.map(a => ({
                medicalHistoryDataId: a.medicalHistoryDataId || 0,
                facilityId: this.facilityId,
                branchId: this.branchId,
                patientId: this.patientId,
                visitId: this.visitId,
                visitType: this.visitType,
                medicalHistoryMasterId: a.medicalHistoryMasterId,
                meddSelectedOption: a.status,
                meddSince: "",
                meddIsRisk: a.isRisk === "Yes",
                meddNotes: a.notes || "",
                meddPlanOfManagement: a.planOfManagement || "",
                meddComments: ""
            }));

            if (this.noDrugAllergiesEntry && this.hasDrugAllergies === false) {
                backendPayload.push({
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: this.noDrugAllergiesEntry.medicalHistoryMasterId,
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                });
            }

            let result;
            if (isEditing) {
                result = await DrugAllergiesService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    backendPayload
                );
            } else {
                result = await DrugAllergiesService.save(backendPayload);
            }

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.editingRecordId = null;
            });
            
            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                const mappedAllergies: AllergyEntry[] = saveResponse
                    .map((responseItem: any, index: number) => {
                        const originalAllergy = activeAllergies[index];
                        
                        if (!originalAllergy) {
                            return null;
                        }

                        return {
                            medicalHistoryMasterId: originalAllergy.medicalHistoryMasterId,
                            medicalHistoryDataId: responseItem.medicalHistoryDataId,
                            allergen: originalAllergy.allergen,
                            type: "yesno" as const,
                            status: originalAllergy.status,
                            notes: responseItem.meddNotes || originalAllergy.notes || "",
                            isRisk: responseItem.meddIsRisk ? "Yes" : "No" as "Yes" | "No",
                            planOfManagement: responseItem.meddPlanOfManagement || originalAllergy.planOfManagement || "",
                            displayOrder: originalAllergy.displayOrder
                        };
                    })
                    .filter((item): item is AllergyEntry => item !== null);
                
                if (mappedAllergies.length > 0) {
                    const savedRecord: SavedDrugAllergies = {
                        id: saveResponse[0].medicalHistoryDataId?.toString() || Date.now().toString(),
                        date: new Date(),
                        hasDrugAllergies: true,
                        allergies: mappedAllergies
                    };
                    
                    runInAction(() => {
                        if (isEditing && this.editingRecordId) {
                            const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                            if (recordIndex !== -1) {
                                this.savedRecords[recordIndex] = savedRecord;
                            } else {
                                this.savedRecords.unshift(savedRecord);
                            }
                        } else {
                            this.savedRecords.unshift(savedRecord);
                        }
                    });
                }
            }
            
            runInAction(() => {
                this.allergies.forEach(allergy => {
                    allergy.status = "No";
                    allergy.notes = "";
                    allergy.isRisk = "No";
                    allergy.planOfManagement = "";
                    allergy.medicalHistoryDataId = undefined;
                });
                
                this.newAllergenName = "";
                this.duplicateError = "";
                this.editingRecordId = null;
                this.hasDrugAllergies = null;
                
                this.setActiveTab("LIST");
            });
            
            return true;

        } catch (error) {
            logger.error("[DrugAllergiesStore] Failed to save:", error);
            runInAction(() => {
                this.loadError = error instanceof Error ? error.message : "Failed to save";
            });
            return false;
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }

    async resetForm() {
        runInAction(() => {
            this.allergies.forEach(allergy => {
                allergy.status = "No";
                allergy.notes = "";
                allergy.isRisk = "No";
                allergy.planOfManagement = "";
                allergy.medicalHistoryDataId = undefined;
            });
            
            this.newAllergenName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasDrugAllergies = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    clearAllRecords() {
        this.savedRecords = [];
    }

    setNewAllergenName(name: string) {
        this.newAllergenName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomAllergen() {
        if (this.newAllergenName.trim()) {
            const existingAllergen = this.allergies.find(
                a => a.allergen.toLowerCase() === this.newAllergenName.trim().toLowerCase()
            );

            if (existingAllergen) {
                this.duplicateError = `"${existingAllergen.allergen}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newAllergen: AllergyEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                allergen: this.newAllergenName.trim(),
                type: "yesno",
                status: "No",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999
            };
            this.allergies.push(newAllergen);
            this.newAllergenName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const allergiesDescription = this.allergies
            .map(item => `- ${item.allergen}: "Yes" or "No"`)
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their drug allergies. Extract the relevant allergens from their speech.

Available drug allergens:
${allergiesDescription}

For each allergen mentioned, extract:
- allergen: The allergen name (must match one from the list above)
- status: "Yes" or "No" (does the patient have this allergy?)
- notes: Any additional notes about the reaction (e.g., "rash", "anaphylaxis", "mild itching")
- isRisk: "Yes" or "No" (is this a serious/life-threatening allergy?)
- planOfManagement: Any treatment or avoidance plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "allergies": {
        "<allergen_name>": {
            "status": "Yes" | "No",
            "notes": "<reaction description>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<management plan>"
        }
    }
}`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[DrugAllergiesStore] Received transcription data:", data);
        
        const allergies = data.allergies as JsonObject | undefined;
        if (!allergies || typeof allergies !== 'object') {
            logger.warn("[DrugAllergiesStore] No allergies found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasDrugAllergies = true;

            for (const [allergenName, allergyData] of Object.entries(allergies)) {
                if (!allergyData || typeof allergyData !== 'object') continue;

                const allergyIndex = this.allergies.findIndex(
                    a => a.allergen.toLowerCase() === allergenName.toLowerCase()
                );
                
                if (allergyIndex === -1) {
                    logger.warn(`[DrugAllergiesStore] Unknown allergen: ${allergenName}`);
                    continue;
                }

                const allerg = allergyData as JsonObject;
                const allergy = this.allergies[allergyIndex];

                if (allerg.status === 'Yes' || allerg.status === 'No') {
                    allergy.status = allerg.status;
                }

                if (allergy.status === 'Yes') {
                    if (allerg.notes && typeof allerg.notes === 'string') {
                        allergy.notes = allerg.notes;
                    }
                    if (allerg.isRisk === 'Yes' || allerg.isRisk === 'No') {
                        allergy.isRisk = allerg.isRisk;
                    }
                    if (allerg.planOfManagement && typeof allerg.planOfManagement === 'string') {
                        allergy.planOfManagement = allerg.planOfManagement;
                    }
                }
            }
        });
    }

    async mount(
        patientId: string | number, // ✅ Changed to support string
        facilityId: number = 1, 
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'Drug'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        await this.loadMasterData();
    }

    unmount() {
        // Nothing to do on unmount
    }
}