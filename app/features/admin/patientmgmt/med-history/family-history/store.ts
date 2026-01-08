import { makeObservable, observable, action } from "mobx";
import familiesData from "./families.json";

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
            selectedOption: item.type === "options" ? "" : "No",  // ✅ Empty string for options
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
        
        if (option === "" || option === "No") {  // ✅ Check for empty string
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
                c => c.selectedOption !== "" && c.selectedOption !== "No"  // ✅ Filter empty string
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