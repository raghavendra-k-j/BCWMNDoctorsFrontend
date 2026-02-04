import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    FamilyHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/family-history-service';

export interface FamilyConditionEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    condition: string;
    inputType: string;
    options: string[];
    selectedOption: string | string[];
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
}

export interface SavedFamilyHistory {
    id: string;
    date: Date;
    hasFamilyHistory: boolean;
    conditions: FamilyConditionEntry[];
}

export class FamilyHistoryStore {
    hasFamilyHistory: boolean | null = null;
    conditions: FamilyConditionEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedFamilyHistory[] = [];
    isSaving: boolean = false;
    newConditionName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    
    patientId: string | number = "";
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Fam';
    
    editingRecordId: string | null = null;
    
    // ✅ NEW: Workflow state management
    isFirstVisit: boolean = true;
    hasExistingData: boolean = false;
    hasCheckedForData: boolean = false;
    
    private noFamilyHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasFamilyHistory: observable,
            conditions: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newConditionName: observable,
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
            setHasFamilyHistory: action,
            updateConditionOption: action,
            updateConditionNotes: action,
            updateConditionIsRisk: action,
            updateConditionPlanOfManagement: action,
            setActiveTab: action,
            saveFamilyHistory: action,
            setNewConditionName: action,
            addCustomCondition: action,
            clearForm: action,
            loadRecordForEditing: action,
            checkForExistingData: action,
            reset: action,
        });
    }

    // ✅ Reset method to clear all data when switching patients
    reset() {
        this.hasFamilyHistory = null;
        this.conditions = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newConditionName = "";
        this.duplicateError = "";
        this.isLoading = false;
        this.loadError = null;
        this.editingRecordId = null;
        this.isFirstVisit = true;
        this.hasExistingData = false;
        this.hasCheckedForData = false;
        this.noFamilyHistoryEntry = null;
        
        logger.info("[FamilyHistoryStore] Store reset for new patient");
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const result = await FamilyHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeConditionsFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[FamilyHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    // ✅ FIXED: Handle null options for Free text inputs
    private initializeConditionsFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noFamilyHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no family history"
        ) || null;

        const actualConditions = masterData.filter(
            item => item.name.toLowerCase() !== "no family history"
        );

        const sortedData = [...actualConditions].sort((a, b) => a.displayOrder - b.displayOrder);

        this.conditions = sortedData.map(item => {
            // ✅ FIX: Handle null options for Free text inputs
            const options = item.options 
                ? item.options.split(',').map(opt => opt.trim())
                : []; // Empty array for Free text inputs
            
            const isMultiSelect = item.inputType.toLowerCase() === "multi select";
            const isFreeText = item.inputType.toLowerCase() === "free text";
            
            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                condition: item.name,
                inputType: item.inputType,
                options: options,
                // ✅ For free text, use empty string; for multi-select use array
                selectedOption: isFreeText ? "" : (isMultiSelect ? [] : ""),
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[FamilyHistoryStore] Initialized conditions from API:", {
            total: this.conditions.length,
            freeTextItems: this.conditions.filter(c => c.inputType.toLowerCase() === "free text").length,
            multiSelectItems: this.conditions.filter(c => c.inputType.toLowerCase() === "multi select").length,
            singleSelectItems: this.conditions.filter(c => c.inputType.toLowerCase() === "single select").length
        });
    }

    // ✅ Check for existing data without loading it
    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[FamilyHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[FamilyHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await FamilyHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[FamilyHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'} - ${this.isFirstVisit ? 'First visit' : 'Subsequent visit'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[FamilyHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    // ✅ Load patient data and auto-edit
    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[FamilyHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[FamilyHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await FamilyHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasFamilyHistory = true;
                    
                    // ✅ Group ALL items together as one record
                    const allConditions: FamilyConditionEntry[] = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noFamilyHistoryEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.conditions.find(
                                c => c.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const selectedOptions = item.meddSelectedOption.split(",").map((s: string) => s.trim());
                            const isMultiSelect = masterItem?.inputType.toLowerCase() === "multi select";

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                condition: masterItem?.condition || "Unknown",
                                inputType: masterItem?.inputType || "Single Select",
                                options: masterItem?.options || [],
                                selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        });
                    
                    if (allConditions.length > 0) {
                        const firstItem = patientData[0];
                        
                        // ✅ Create ONE record with ALL conditions
                        const record: SavedFamilyHistory = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasFamilyHistory: true,
                            conditions: allConditions
                        };
                        
                        this.savedRecords = [record];
                        
                        // ✅ Load this record for editing
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[FamilyHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalConditions: allConditions.length,
                        conditions: allConditions.map(c => c.condition)
                    });
                } else {
                    logger.info("[FamilyHistoryStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[FamilyHistoryStore] Failed to load patient data for patient", this.patientId);
            }
            this.isLoading = false;
        });
    }

    // ✅ FIXED: Internal method to load record with input type handling
    private loadRecordForEditingInternal(record: SavedFamilyHistory) {
        this.editingRecordId = record.id;
        this.hasFamilyHistory = record.hasFamilyHistory;
        
        // Reset ALL conditions first based on their input type
        this.conditions.forEach(condition => {
            const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
            const isFreeText = condition.inputType.toLowerCase() === "free text";
            
            if (isFreeText) {
                condition.selectedOption = "";
            } else if (isMultiSelect) {
                condition.selectedOption = [];
            } else {
                condition.selectedOption = "";
            }
            
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
            condition.medicalHistoryDataId = undefined;
        });

        // Load ALL saved conditions
        record.conditions.forEach(savedCondition => {
            const conditionIndex = this.conditions.findIndex(
                c => c.medicalHistoryMasterId === savedCondition.medicalHistoryMasterId
            );
            
            if (conditionIndex !== -1) {
                this.conditions[conditionIndex] = { ...savedCondition };
            } else {
                this.conditions.push({ ...savedCondition });
            }
        });
        
        logger.debug("[FamilyHistoryStore] Loaded record for editing (internal):", record.id);
    }

    loadRecordForEditing(record: SavedFamilyHistory) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
        
        logger.debug("[FamilyHistoryStore] Loaded record for editing and switched to ADD tab:", record.id);
    }

    // ✅ FIXED: Handle different input types properly
    setHasFamilyHistory(value: boolean) {
        this.hasFamilyHistory = value;
        
        if (value === false) {
            this.conditions.forEach(condition => {
                const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                const isFreeText = condition.inputType.toLowerCase() === "free text";
                
                // Reset based on input type
                if (isFreeText) {
                    condition.selectedOption = "";
                } else if (isMultiSelect) {
                    condition.selectedOption = [];
                } else {
                    condition.selectedOption = "";
                }
                
                condition.notes = "";
                condition.isRisk = "No";
                condition.planOfManagement = "";
                condition.medicalHistoryDataId = undefined;
            });
            
            this.newConditionName = "";
            this.duplicateError = "";
        }
    }

    // ✅ FIXED: Better empty detection for different input types
    updateConditionOption(index: number, option: string | string[]) {
        const condition = this.conditions[index];
        condition.selectedOption = option;
        
        // Check if it's empty based on input type
        const isFreeText = condition.inputType.toLowerCase() === "free text";
        const isEmpty = isFreeText 
            ? (typeof option === "string" && option.trim() === "")
            : (Array.isArray(option) 
                ? option.length === 0 
                : (option === "" || option === "No" || option === "Select"));
        
        if (isEmpty) {
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
        }
    }

    updateConditionNotes(index: number, value: string) {
        this.conditions[index].notes = value;
    }

    updateConditionIsRisk(index: number, risk: "Yes" | "No") {
        this.conditions[index].isRisk = risk;
    }

    updateConditionPlanOfManagement(index: number, value: string) {
        this.conditions[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

   async saveFamilyHistory() {
        this.isSaving = true;

        try {
            const activeConditions = this.conditions.filter(c => {
                if (Array.isArray(c.selectedOption)) {
                    return c.selectedOption.length > 0;
                }
                return c.selectedOption !== "" && c.selectedOption !== "No";
            });

            if (activeConditions.length === 0 && this.hasFamilyHistory !== false) {
                logger.warn("[FamilyHistoryStore] No active conditions to save");
                runInAction(() => {
                    this.loadError = "Please select at least one condition or mark 'No Family History'";
                });
                return false;
            }

            // ✅ Split conditions into EXISTING and NEW
            const existingConditions = activeConditions.filter(c => c.medicalHistoryDataId && c.medicalHistoryDataId > 0);
            const newConditions = activeConditions.filter(c => !c.medicalHistoryDataId || c.medicalHistoryDataId === 0);
            
            logger.info("[FamilyHistoryStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveConditions: activeConditions.length,
                existingConditions: existingConditions.length,
                newConditions: newConditions.length,
                existingList: existingConditions.map(c => c.condition),
                newList: newConditions.map(c => c.condition)
            });
            
            const createPayloadFromConditions = (conditions: FamilyConditionEntry[]): MedicalHistoryDataPayload[] => {
                return conditions.map(c => {
                    const selectedOptionStr = Array.isArray(c.selectedOption)
                        ? c.selectedOption.join(", ")
                        : c.selectedOption;

                    return {
                        medicalHistoryDataId: c.medicalHistoryDataId || 0,
                        facilityId: this.facilityId,
                        branchId: this.branchId,
                        patientId: this.patientId,
                        visitId: this.visitId,
                        visitType: this.visitType,
                        medicalHistoryMasterId: c.medicalHistoryMasterId,
                        meddSelectedOption: selectedOptionStr,
                        meddSince: "",
                        meddIsRisk: c.isRisk === "Yes",
                        meddNotes: c.notes || "",
                        meddPlanOfManagement: c.planOfManagement || "",
                        meddComments: ""
                    };
                });
            };

            let allResponses: any[] = [];

            // ✅ FIX: UPDATE existing conditions if any
            if (existingConditions.length > 0) {
                logger.info("[FamilyHistoryStore] Updating existing conditions");
                const updatePayload = createPayloadFromConditions(existingConditions);
                const updateResult = await FamilyHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update existing conditions: ${updateResult.getError().message}`);
                }

                // ✅ FIX: Handle both array and single object responses
                const updateResponse = updateResult.getData();
                logger.info("[FamilyHistoryStore] Update response type:", Array.isArray(updateResponse) ? 'array' : typeof updateResponse);
                
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse && typeof updateResponse === 'object') {
                    allResponses.push(updateResponse);
                }
            }

            // ✅ FIX: CREATE new conditions if any
            if (newConditions.length > 0) {
                logger.info("[FamilyHistoryStore] Creating new conditions");
                const createPayload = createPayloadFromConditions(newConditions);
                const createResult = await FamilyHistoryService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create new conditions: ${createResult.getError().message}`);
                }

                // ✅ FIX: Handle both array and single object responses
                const createResponse = createResult.getData();
                logger.info("[FamilyHistoryStore] Create response type:", Array.isArray(createResponse) ? 'array' : typeof createResponse);
                
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse && typeof createResponse === 'object') {
                    allResponses.push(createResponse);
                }
            }

            // ✅ FIX: Handle "No Family History" case
            if (this.noFamilyHistoryEntry && this.hasFamilyHistory === false) {
                const noHistoryPayload: MedicalHistoryDataPayload[] = [{
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: this.noFamilyHistoryEntry.medicalHistoryMasterId,
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                }];

                const noHistoryResult = await FamilyHistoryService.save(noHistoryPayload);
                if (noHistoryResult.isError()) {
                    throw new Error(`Failed to save "No Family History": ${noHistoryResult.getError().message}`);
                }
                
                // ✅ FIX: Handle both array and single object responses
                const noHistoryResponse = noHistoryResult.getData();
                if (Array.isArray(noHistoryResponse)) {
                    allResponses.push(...noHistoryResponse);
                } else if (noHistoryResponse && typeof noHistoryResponse === 'object') {
                    allResponses.push(noHistoryResponse);
                }
            }

            logger.info("[FamilyHistoryStore] Total responses collected:", allResponses.length);

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            if (allResponses.length > 0) {
                const mappedConditions: FamilyConditionEntry[] = allResponses
                    .map((responseItem: any) => {
                        const originalCondition = activeConditions.find(
                            c => c.medicalHistoryMasterId === responseItem.medicalHistoryMasterId
                        );
                        
                        if (!originalCondition) {
                            return null;
                        }

                        return {
                            medicalHistoryMasterId: originalCondition.medicalHistoryMasterId,
                            medicalHistoryDataId: responseItem.medicalHistoryDataId,
                            condition: originalCondition.condition,
                            inputType: originalCondition.inputType,
                            options: originalCondition.options,
                            selectedOption: originalCondition.selectedOption,
                            notes: responseItem.meddNotes || originalCondition.notes || "",
                            isRisk: responseItem.meddIsRisk ? "Yes" : "No",
                            planOfManagement: responseItem.meddPlanOfManagement || originalCondition.planOfManagement || "",
                            displayOrder: originalCondition.displayOrder
                        };
                    })
                    .filter((item): item is FamilyConditionEntry => item !== null);
                
                if (mappedConditions.length > 0) {
                    const recordDate = allResponses[0].createdAt 
                        ? new Date(allResponses[0].createdAt)
                        : new Date();
                    
                    const savedRecord: SavedFamilyHistory = {
                        id: `record_${this.patientId}`,
                        date: recordDate,
                        hasFamilyHistory: true,
                        conditions: mappedConditions
                    };
                    
                    runInAction(() => {
                        this.savedRecords = [savedRecord];
                        this.editingRecordId = null;
                        
                        logger.info("[FamilyHistoryStore] Updated record with", mappedConditions.length, "conditions");
                    });
                }
            }
            
            runInAction(() => {
                this.conditions.forEach(condition => {
                    const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                    const isFreeText = condition.inputType.toLowerCase() === "free text";
                    
                    if (isFreeText) {
                        condition.selectedOption = "";
                    } else if (isMultiSelect) {
                        condition.selectedOption = [];
                    } else {
                        condition.selectedOption = "";
                    }
                    
                    condition.notes = "";
                    condition.isRisk = "No";
                    condition.planOfManagement = "";
                    condition.medicalHistoryDataId = undefined;
                });
                
                this.newConditionName = "";
                this.duplicateError = "";
                this.hasFamilyHistory = null;
            });
            
            logger.info("[FamilyHistoryStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[FamilyHistoryStore] Failed to save for patient:", this.patientId, error);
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
    // ✅ FIXED: Handle input types in reset
    async resetForm() {
        runInAction(() => {
            this.conditions.forEach(condition => {
                const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                const isFreeText = condition.inputType.toLowerCase() === "free text";
                
                if (isFreeText) {
                    condition.selectedOption = "";
                } else if (isMultiSelect) {
                    condition.selectedOption = [];
                } else {
                    condition.selectedOption = "";
                }
                
                condition.notes = "";
                condition.isRisk = "No";
                condition.planOfManagement = "";
                condition.medicalHistoryDataId = undefined;
            });
            
            this.newConditionName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasFamilyHistory = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    deleteSavedRecord(id: string) {
        this.savedRecords = this.savedRecords.filter(r => r.id !== id);
    }

    setNewConditionName(name: string) {
        this.newConditionName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomCondition() {
        if (this.newConditionName.trim()) {
            const existingCondition = this.conditions.find(
                c => c.condition.toLowerCase() === this.newConditionName.trim().toLowerCase()
            );

            if (existingCondition) {
                this.duplicateError = `"${existingCondition.condition}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newCondition: FamilyConditionEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                condition: this.newConditionName.trim(),
                inputType: "Single Select",
                options: ["Select", "Mother", "Father", "Sister", "Brother", "No"],
                selectedOption: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999
            };
            this.conditions.push(newCondition);
            this.newConditionName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const conditionsDescription = this.conditions
            .map(item => {
                const isMulti = item.inputType.toLowerCase() === "multi select";
                const isFreeText = item.inputType.toLowerCase() === "free text";
                
                if (isFreeText) {
                    return `- ${item.condition}: Free text input (describe details)`;
                }
                
                const optionsStr = item.options.join(', ');
                return `- ${item.condition}: Options are [${optionsStr}]${isMulti ? " (can select multiple)" : ""}`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their family medical history. Extract the relevant conditions from their speech.

Available family conditions:
${conditionsDescription}

For each condition mentioned, extract:
- condition: The condition name (must match one from the list above)
- selectedOption: For single select use one option (e.g., "Father"), for multi select use array of options (e.g., ["Father", "Uncle"]), for free text use the description
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<condition_name>": {
            "selectedOption": "<single option>" or ["<option1>", "<option2>"] or "<free text>",
            "notes": "<any notes>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}

Only include conditions that are mentioned. Use empty strings for missing optional fields.`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[FamilyHistoryStore] Received transcription data:", data);
        
        const conditions = data.conditions as JsonObject | undefined;
        if (!conditions || typeof conditions !== 'object') {
            logger.warn("[FamilyHistoryStore] No conditions found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasFamilyHistory = true;

            for (const [conditionName, conditionData] of Object.entries(conditions)) {
                if (!conditionData || typeof conditionData !== 'object') continue;

                const conditionIndex = this.conditions.findIndex(
                    c => c.condition.toLowerCase() === conditionName.toLowerCase()
                );
                
                if (conditionIndex === -1) {
                    logger.warn(`[FamilyHistoryStore] Unknown condition: ${conditionName}`);
                    continue;
                }

                const cond = conditionData as JsonObject;
                const condition = this.conditions[conditionIndex];

                if (cond.selectedOption) {
                    if (Array.isArray(cond.selectedOption)) {
                        condition.selectedOption = cond.selectedOption;
                    } else if (typeof cond.selectedOption === 'string') {
                        condition.selectedOption = cond.selectedOption;
                    }
                }

                const hasSelection = Array.isArray(condition.selectedOption)
                    ? condition.selectedOption.length > 0
                    : condition.selectedOption !== "" && condition.selectedOption !== "No";

                if (hasSelection) {
                    if (cond.notes && typeof cond.notes === 'string') {
                        condition.notes = cond.notes;
                    }
                    if (cond.isRisk === 'Yes' || cond.isRisk === 'No') {
                        condition.isRisk = cond.isRisk;
                    }
                    if (cond.planOfManagement && typeof cond.planOfManagement === 'string') {
                        condition.planOfManagement = cond.planOfManagement;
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
        visitType: string = 'Fam'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[FamilyHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[FamilyHistoryStore] Unmounting");
    }
}