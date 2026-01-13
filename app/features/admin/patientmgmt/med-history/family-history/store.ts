import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { FamilyHistoryService, type MedicalHistoryMasterItem } from './services/family-history-service';

export interface FamilyConditionEntry {
    medicalHistoryMasterId: number;
    condition: string;
    inputType: string; // ✅ CHANGED: Store raw string from API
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
            setHasFamilyHistory: action,
            updateConditionOption: action,
            updateConditionNotes: action,
            updateConditionIsRisk: action,
            updateConditionPlanOfManagement: action,
            setActiveTab: action,
            saveFamilyHistory: action,
            loadSavedRecords: action,
            setNewConditionName: action,
            addCustomCondition: action,
            clearAllRecords: action,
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
            
            // ✅ FIXED: Check for "Multi select" or "Multi Select" (case insensitive)
            const isMultiSelect = item.inputType.toLowerCase() === "multi select";
            
            logger.debug(`[FamilyHistoryStore] ${item.name}: inputType="${item.inputType}", isMultiSelect=${isMultiSelect}`);
            
            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                condition: item.name,
                inputType: item.inputType, // ✅ Store original value from API
                options: options,
                selectedOption: isMultiSelect ? [] : "", // ✅ Array for multi, string for single
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[FamilyHistoryStore] Initialized conditions from API:", this.conditions);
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

    saveFamilyHistory() {
        this.isSaving = true;

        try {
            const activeConditions = this.conditions.filter(c => {
                if (Array.isArray(c.selectedOption)) {
                    return c.selectedOption.length > 0;
                }
                return c.selectedOption !== "" && c.selectedOption !== "No";
            });

            const dataToSave = {
                hasFamilyHistory: this.hasFamilyHistory!,
                conditions: activeConditions.map(c => ({ ...c })),
                noFamilyHistory: this.noFamilyHistoryEntry ? {
                    medicalHistoryMasterId: this.noFamilyHistoryEntry.medicalHistoryMasterId,
                    selectedOption: this.hasFamilyHistory ? "No" : "Yes"
                } : null
            };

            logger.debug("[FamilyHistoryStore] Saving family history:", dataToSave);

            const newRecord: SavedFamilyHistory = {
                id: Date.now().toString(),
                date: new Date(),
                hasFamilyHistory: this.hasFamilyHistory!,
                conditions: activeConditions.map(c => ({ ...c })),
            };

            this.savedRecords.unshift(newRecord);
            console.log("Successfully saved family history:", newRecord);
            this.resetForm();
            return true;
        } catch (error) {
            console.error("Failed to save family history:", error);
            return false;
        } finally {
            this.isSaving = false;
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

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('familyHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.savedRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date),
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load saved records:", error);
        }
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

    clearAllRecords() {
        this.savedRecords = [];
        localStorage.removeItem('familyHistoryRecords');
    }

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

Example: If user says "My father and uncle both had heart disease":
{
    "conditions": {
        "Heart Disease": {
            "selectedOption": ["Father", "Uncle"],
            "notes": "",
            "isRisk": "Yes",
            "planOfManagement": ""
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

    async mount() {
        this.loadSavedRecords();
        await this.loadMasterData();
    }

    unmount() {
        try {
            localStorage.setItem('familyHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}