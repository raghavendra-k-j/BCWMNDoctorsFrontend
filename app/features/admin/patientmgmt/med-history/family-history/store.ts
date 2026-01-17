import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    FamilyHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem // ✅ Import this
} from './services/family-history-service';

export interface FamilyConditionEntry {
    medicalHistoryMasterId: number;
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
    savedRecords: SavedFamilyHistory[] = []; // ✅ Now loaded from backend only
    isSaving: boolean = false;
    newConditionName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    
    patientId: number = 0;
    facilityId: number = 1;
    branchId: number = 0;
    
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
        });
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

    private initializeConditionsFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noFamilyHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no family history"
        ) || null;

        const actualConditions = masterData.filter(
            item => item.name.toLowerCase() !== "no family history"
        );

        const sortedData = [...actualConditions].sort((a, b) => a.displayOrder - b.displayOrder);

        this.conditions = sortedData.map(item => {
            const options = item.options.split(',').map(opt => opt.trim());
            const isMultiSelect = item.inputType.toLowerCase() === "multi select";
            
            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                condition: item.name,
                inputType: item.inputType,
                options: options,
                selectedOption: isMultiSelect ? [] : "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[FamilyHistoryStore] Initialized conditions from API:", this.conditions);
    }

    // ✅ NEW: Load patient's saved data from backend
    async loadPatientData() {
        if (this.patientId === 0) {
            logger.warn("[FamilyHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await FamilyHistoryService.getPatientData(this.patientId, "Family History");

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                if (patientData.length > 0) {
                    // Convert backend data to SavedFamilyHistory format
                    const savedRecord: SavedFamilyHistory = {
                        id: patientData[0].medicalHistoryDataId.toString(),
                        date: new Date(patientData[0].updatedAt || patientData[0].createdAt || new Date()),
                        hasFamilyHistory: true,
                        conditions: patientData
                            .filter(item => item.medicalHistoryMasterId !== this.noFamilyHistoryEntry?.medicalHistoryMasterId)
                            .map(item => {
                                // Find the master data for this item
                                const masterItem = this.conditions.find(
                                    c => c.medicalHistoryMasterId === item.medicalHistoryMasterId
                                );

                                const selectedOptions = item.meddSelectedOption.split(",").map(s => s.trim());
                                const isMultiSelect = masterItem?.inputType.toLowerCase() === "multi select";

                                return {
                                    medicalHistoryMasterId: item.medicalHistoryMasterId,
                                    condition: masterItem?.condition || "Unknown",
                                    inputType: masterItem?.inputType || "Single Select",
                                    options: masterItem?.options || [],
                                    selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                    notes: item.meddNotes,
                                    isRisk: item.meddIsRisk === "1" ? "Yes" : "No",
                                    planOfManagement: item.meddPlanOfManagement,
                                    displayOrder: masterItem?.displayOrder || 999
                                };
                            })
                    };

                    this.savedRecords = [savedRecord];
                    logger.info("[FamilyHistoryStore] Loaded patient data from backend:", savedRecord);
                } else {
                    this.savedRecords = [];
                    logger.info("[FamilyHistoryStore] No patient data found");
                }
            } else {
                logger.warn("[FamilyHistoryStore] Error loading patient data:", result.getError());
                this.savedRecords = [];
            }
            this.isLoading = false;
        });
    }

    setHasFamilyHistory(value: boolean) {
        this.hasFamilyHistory = value;
    }

    updateConditionOption(index: number, option: string | string[]) {
        const condition = this.conditions[index];
        condition.selectedOption = option;
        
        const isEmpty = Array.isArray(option) 
            ? option.length === 0 
            : (option === "" || option === "No");
        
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

        // Check if there's anything to save
        if (activeConditions.length === 0 && this.hasFamilyHistory !== false) {
            logger.warn("[FamilyHistoryStore] No active conditions to save");
            runInAction(() => {
                this.loadError = "Please select at least one condition or mark 'No Family History'";
            });
            return false;
        }

        const backendPayload: MedicalHistoryDataPayload[] = activeConditions.map(c => {
            const selectedOptionStr = Array.isArray(c.selectedOption)
                ? c.selectedOption.join(", ")
                : c.selectedOption;

            return {
                medicalHistoryDataId: 0,
                facilityId: this.facilityId,
                branchId: this.branchId,
                patientId: this.patientId,
                medicalHistoryMasterId: c.medicalHistoryMasterId,
                meddSelectedOption: selectedOptionStr,
                meddSince: "",
                meddIsRisk: c.isRisk === "Yes" ? "1" : "0",
                meddNotes: c.notes || "",
                meddPlanOfManagement: c.planOfManagement || "",
                meddComments: ""
            };
        });

        if (this.noFamilyHistoryEntry && this.hasFamilyHistory === false) {
            backendPayload.push({
                medicalHistoryDataId: 0,
                facilityId: this.facilityId,
                branchId: this.branchId,
                patientId: this.patientId,
                medicalHistoryMasterId: this.noFamilyHistoryEntry.medicalHistoryMasterId,
                meddSelectedOption: "Yes",
                meddSince: "",
                meddIsRisk: "0",
                meddNotes: "",
                meddPlanOfManagement: "",
                meddComments: ""
            });
        }

        console.log('=== FAMILY HISTORY SAVE DEBUG ===');
        console.log('PatientID:', this.patientId);
        console.log('FacilityID:', this.facilityId);
        console.log('BranchID:', this.branchId);
        console.log('Active Conditions:', activeConditions.length);
        console.log('Payload Items:', backendPayload.length);
        console.log('Payload:', JSON.stringify(backendPayload, null, 2));
        console.log('=================================');

        logger.debug("[FamilyHistoryStore] Saving to backend:", backendPayload);

        const result = await FamilyHistoryService.save(backendPayload);

        if (result.isError()) {
            const error = result.getError();
            console.error('=== SAVE ERROR ===');
            console.error('Error message:', error.message);
            console.error('==================');
            throw new Error(error.message);
        }

        console.log('=== SAVE SUCCESS ===');
        console.log('Response:', result.getData());
        console.log('===================');

        logger.info("[FamilyHistoryStore] Backend save successful:", result.getData());

        // ✅ Clear any previous errors
        runInAction(() => {
            this.loadError = null;
        });

        // ✅ Wait a bit for backend to fully process (500ms)
        await new Promise(resolve => setTimeout(resolve, 500));

        // ✅ Reload from backend after save
        console.log('=== RELOADING PATIENT DATA ===');
        await this.loadPatientData();
        console.log('=== RELOAD COMPLETE ===');
        console.log('Saved Records Count:', this.savedRecords.length);
        console.log('Saved Records:', this.savedRecords);
        console.log('==============================');
        
        logger.info("[FamilyHistoryStore] Successfully saved and reloaded family history");
        
        // ✅ Reset form after successful save and reload
        await this.resetForm();
        
        // ✅ Switch to LIST tab to show the saved data
        runInAction(() => {
            this.setActiveTab("LIST");
        });
        
        return true;

    } catch (error) {
        logger.error("[FamilyHistoryStore] Failed to save family history:", error);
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
        await this.loadMasterData();
        this.newConditionName = "";
        this.duplicateError = "";
    }

    async clearForm() {
        await this.loadMasterData();
        this.newConditionName = "";
        this.duplicateError = "";
    }

    // ✅ REMOVED: loadSavedRecords() - no more localStorage

    deleteSavedRecord(id: string) {
        // ✅ TODO: Implement backend DELETE if needed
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

    // ✅ REMOVED: clearAllRecords() - no localStorage

    getTranscriptionPrompt(): string {
        const conditionsDescription = this.conditions
            .map(item => {
                const isMulti = item.inputType.toLowerCase() === "multi select";
                const optionsStr = item.options.join(', ');
                return `- ${item.condition}: Options are [${optionsStr}]${isMulti ? " (can select multiple)" : ""}`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their family medical history. Extract the relevant conditions from their speech.

Available family conditions:
${conditionsDescription}

For each condition mentioned, extract:
- condition: The condition name (must match one from the list above)
- selectedOption: For single select use one option (e.g., "Father"), for multi select use array of options (e.g., ["Father", "Uncle"])
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<condition_name>": {
            "selectedOption": "<single option>" or ["<option1>", "<option2>"],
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

    async mount(patientId: number, facilityId: number = 1, branchId: number = 0) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        
        await this.loadMasterData();
        await this.loadPatientData(); // ✅ Load existing patient data from backend
    }

    unmount() {
        // ✅ REMOVED: localStorage save logic
        // Nothing to do on unmount now
    }
}