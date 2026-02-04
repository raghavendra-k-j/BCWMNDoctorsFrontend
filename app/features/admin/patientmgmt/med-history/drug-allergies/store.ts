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
    
    patientId: string | number = "";
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Drug';
    
    editingRecordId: string | null = null;
    
    // ✅ New properties for visit state management
    isFirstVisit: boolean = true;
    hasExistingData: boolean = false;
    hasCheckedForData: boolean = false;
    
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
            isFirstVisit: observable,
            hasExistingData: observable,
            hasCheckedForData: observable,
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
            checkForExistingData: action,
            reset: action,
        });
    }

    // ✅ Reset method to clear all data when switching patients
    reset() {
        this.hasDrugAllergies = null;
        this.allergies = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newAllergenName = "";
        this.duplicateError = "";
        this.isLoading = false;
        this.loadError = null;
        this.editingRecordId = null;
        this.isFirstVisit = true;
        this.hasExistingData = false;
        this.hasCheckedForData = false;
        this.noDrugAllergiesEntry = null;
        
        logger.info("[DrugAllergiesStore] Store reset for new patient");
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

        logger.debug("[DrugAllergiesStore] Initialized allergies from API:", this.allergies.length);
    }

    // ✅ Check for existing data without loading it
    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[DrugAllergiesStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[DrugAllergiesStore] Checking for existing patient data for:", this.patientId);

        const result = await DrugAllergiesService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[DrugAllergiesStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'} - ${this.isFirstVisit ? 'First visit' : 'Subsequent visit'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[DrugAllergiesStore] Could not check for data, assuming first visit");
            }
        });
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[DrugAllergiesStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[DrugAllergiesStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await DrugAllergiesService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasDrugAllergies = true;
                    
                    // ✅ Group ALL items together as one record
                    const allAllergies: AllergyEntry[] = patientData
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
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No" as "Yes" | "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        });
                    
                    if (allAllergies.length > 0) {
                        const firstItem = patientData[0];
                        
                        // ✅ Create ONE record with ALL allergies
                        const record: SavedDrugAllergies = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasDrugAllergies: true,
                            allergies: allAllergies
                        };
                        
                        this.savedRecords = [record];
                        
                        // ✅ Load this record for editing
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[DrugAllergiesStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalAllergies: allAllergies.length,
                        allergies: allAllergies.map(a => a.allergen)
                    });
                } else {
                    logger.info("[DrugAllergiesStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[DrugAllergiesStore] Failed to load patient data for patient", this.patientId);
            }
            this.isLoading = false;
        });
    }

    // ✅ Internal method to load record without switching tabs
    private loadRecordForEditingInternal(record: SavedDrugAllergies) {
        this.editingRecordId = record.id;
        this.hasDrugAllergies = record.hasDrugAllergies;
        
        // Reset ALL allergies first
        this.allergies.forEach(allergy => {
            allergy.status = "No";
            allergy.notes = "";
            allergy.isRisk = "No";
            allergy.planOfManagement = "";
            allergy.medicalHistoryDataId = undefined;
        });

        // Load ALL saved allergies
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
        
        logger.debug("[DrugAllergiesStore] Loaded record for editing (internal):", record.id);
    }

    loadRecordForEditing(record: SavedDrugAllergies) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
        
        logger.debug("[DrugAllergiesStore] Loaded record for editing and switched to ADD tab:", record.id);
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

            // ✅ Split allergies into EXISTING and NEW
            const existingAllergies = activeAllergies.filter(a => a.medicalHistoryDataId && a.medicalHistoryDataId > 0);
            const newAllergies = activeAllergies.filter(a => !a.medicalHistoryDataId || a.medicalHistoryDataId === 0);
            
            logger.info("[DrugAllergiesStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveAllergies: activeAllergies.length,
                existingAllergies: existingAllergies.length,
                newAllergies: newAllergies.length,
                existingList: existingAllergies.map(a => a.allergen),
                newList: newAllergies.map(a => a.allergen)
            });
            
            const createPayloadFromAllergies = (allergies: AllergyEntry[]): MedicalHistoryDataPayload[] => {
                return allergies.map(a => ({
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
            };

            let allResponses: any[] = [];

            // ✅ FIX: UPDATE existing allergies if any
            if (existingAllergies.length > 0) {
                logger.info("[DrugAllergiesStore] Updating existing allergies");
                const updatePayload = createPayloadFromAllergies(existingAllergies);
                const updateResult = await DrugAllergiesService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update existing allergies: ${updateResult.getError().message}`);
                }

                // ✅ FIX: Handle both array and single object responses
                const updateResponse = updateResult.getData();
                logger.info("[DrugAllergiesStore] Update response type:", Array.isArray(updateResponse) ? 'array' : typeof updateResponse);
                
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse && typeof updateResponse === 'object') {
                    allResponses.push(updateResponse);
                }
            }

            // ✅ FIX: CREATE new allergies if any
            if (newAllergies.length > 0) {
                logger.info("[DrugAllergiesStore] Creating new allergies");
                const createPayload = createPayloadFromAllergies(newAllergies);
                const createResult = await DrugAllergiesService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create new allergies: ${createResult.getError().message}`);
                }

                // ✅ FIX: Handle both array and single object responses
                const createResponse = createResult.getData();
                logger.info("[DrugAllergiesStore] Create response type:", Array.isArray(createResponse) ? 'array' : typeof createResponse);
                
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse && typeof createResponse === 'object') {
                    allResponses.push(createResponse);
                }
            }

            // ✅ FIX: Handle "No Drug Allergies" case
            if (this.noDrugAllergiesEntry && this.hasDrugAllergies === false) {
                const noAllergiesPayload: MedicalHistoryDataPayload[] = [{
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
                }];

                const noAllergiesResult = await DrugAllergiesService.save(noAllergiesPayload);
                if (noAllergiesResult.isError()) {
                    throw new Error(`Failed to save "No Drug Allergies": ${noAllergiesResult.getError().message}`);
                }
                
                // ✅ FIX: Handle both array and single object responses
                const noAllergiesResponse = noAllergiesResult.getData();
                if (Array.isArray(noAllergiesResponse)) {
                    allResponses.push(...noAllergiesResponse);
                } else if (noAllergiesResponse && typeof noAllergiesResponse === 'object') {
                    allResponses.push(noAllergiesResponse);
                }
            }

            logger.info("[DrugAllergiesStore] Total responses collected:", allResponses.length);

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            if (allResponses.length > 0) {
                const mappedAllergies: AllergyEntry[] = allResponses
                    .map((responseItem: any) => {
                        const originalAllergy = activeAllergies.find(
                            a => a.medicalHistoryMasterId === responseItem.medicalHistoryMasterId
                        );
                        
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
                    const recordDate = allResponses[0].createdAt 
                        ? new Date(allResponses[0].createdAt)
                        : new Date();
                    
                    const savedRecord: SavedDrugAllergies = {
                        id: `record_${this.patientId}`,
                        date: recordDate,
                        hasDrugAllergies: true,
                        allergies: mappedAllergies
                    };
                    
                    runInAction(() => {
                        this.savedRecords = [savedRecord];
                        this.editingRecordId = null;
                        
                        logger.info("[DrugAllergiesStore] Updated record with", mappedAllergies.length, "allergies");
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
                this.hasDrugAllergies = null;
            });
            
            logger.info("[DrugAllergiesStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[DrugAllergiesStore] Failed to save for patient:", this.patientId, error);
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
    patientId: string | number,
    facilityId: number = 1, 
    branchId: number = 0,
    visitId: number = 1,
    visitType: string = 'Drug' // ✅ Or try 'Drug Allergies' if 'Drug' doesn't work
) {
    this.patientId = patientId;
    this.facilityId = facilityId;
    this.branchId = branchId;
    this.visitId = visitId;
    this.visitType = visitType;
    
    logger.info("[DrugAllergiesStore] Mounting for patient:", {
        patientId,
        facilityId,
        branchId,
        visitId,
        visitType
    });
    
    await this.loadMasterData();
    await this.checkForExistingData();
}

    unmount() {
        logger.info("[DrugAllergiesStore] Unmounting");
    }
}