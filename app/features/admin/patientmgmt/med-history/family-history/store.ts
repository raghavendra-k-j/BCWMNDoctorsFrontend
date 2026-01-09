import { makeObservable, observable, action, runInAction } from "mobx";
import familiesData from "./families.json";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

export interface FamilyConditionEntry {
    condition: string;
    type: "options" | "yesno";
    selectedOption: string;
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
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

    constructor() {
        makeObservable(this, {
            hasFamilyHistory: observable,
            conditions: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newConditionName: observable,
            duplicateError: observable,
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
        });
        this.initializeConditions();
    }

    initializeConditions() {
        const conditionList = familiesData.conditions;
        
        this.conditions = conditionList.map(item => ({
            condition: item.name,
            type: item.type as "options" | "yesno",
            selectedOption: item.type === "options" ? "" : "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
        }));
    }

    setHasFamilyHistory(value: boolean) {
        this.hasFamilyHistory = value;
    }

    updateConditionOption(index: number, option: string) {
        this.conditions[index].selectedOption = option;
        
        if (option === "" || option === "No") {
            this.conditions[index].notes = "";
            this.conditions[index].isRisk = "No";
            this.conditions[index].planOfManagement = "";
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
            const activeConditions = this.conditions.filter(
                c => c.selectedOption !== "" && c.selectedOption !== "No"
            );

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

    resetForm() {
        this.initializeConditions();
        this.newConditionName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('familyHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                this.savedRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date),
                }));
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
                condition: this.newConditionName.trim(),
                type: "yesno",
                selectedOption: "No",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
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

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        // Build conditions description from data
        const conditionsDescription = this.conditions
            .map(item => {
                if (item.type === "options") {
                    // For conditions with options, parse from families.json
                    const conditionData = familiesData.conditions.find(c => c.name === item.condition);
                    if (conditionData && conditionData.options) {
                        const optionsStr = conditionData.options.join(', ');
                        return `- ${item.condition}: Options are [${optionsStr}]`;
                    }
                }
                return `- ${item.condition}: "Yes" or "No"`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their family medical history. Extract the relevant conditions from their speech.

Available family conditions:
${conditionsDescription}

For each condition mentioned, extract:
- condition: The condition name (must match one from the list above)
- selectedOption: The specific option (e.g., family member affected like "Father", "Mother", "Sibling") or "Yes"/"No"
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<condition_name>": {
            "selectedOption": "<option or Yes/No>",
            "notes": "<any notes>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}

Example: If user says "My father had heart disease and my mother has diabetes":
{
    "conditions": {
        "Heart Disease": {
            "selectedOption": "Father",
            "notes": "",
            "isRisk": "Yes",
            "planOfManagement": ""
        },
        "Diabetes": {
            "selectedOption": "Mother",
            "notes": "",
            "isRisk": "Yes",
            "planOfManagement": ""
        }
    }
}

Only include conditions that are mentioned. Use empty strings for missing optional fields.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[FamilyHistoryStore] Received transcription data:", data);
        
        const conditions = data.conditions as JsonObject | undefined;
        if (!conditions || typeof conditions !== 'object') {
            logger.warn("[FamilyHistoryStore] No conditions found in transcription data");
            return;
        }

        runInAction(() => {
            // Auto-set hasFamilyHistory to true if we got any data
            this.hasFamilyHistory = true;

            // Process each condition from the transcription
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

                // Set the selected option
                if (cond.selectedOption && typeof cond.selectedOption === 'string') {
                    condition.selectedOption = cond.selectedOption;
                }

                // Set other fields only if condition has a selection
                if (condition.selectedOption && condition.selectedOption !== "" && condition.selectedOption !== "No") {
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
    //endregion

    mount() {
        this.loadSavedRecords();
    }

    unmount() {
        try {
            localStorage.setItem('familyHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}