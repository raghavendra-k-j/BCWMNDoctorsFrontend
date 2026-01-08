import { makeObservable, observable, action } from "mobx";
import surgeriesData from "./surgeries.json";

export interface SurgeryEntry {
    surgery: string;
    type: "options" | "yesno";
    selectedOption: string;
    notes: string;
    risk: "Yes" | "No";
    planOfManagement: string;
}

export interface SavedSurgicalHistory {
    id: string;
    date: Date;
    hasSurgicalHistory: boolean;
    surgeries: SurgeryEntry[];
}

export class SurgicalHistoryStore {
    hasSurgicalHistory: boolean | null = null;
    surgeries: SurgeryEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedSurgicalHistory[] = [];
    isSaving: boolean = false;
    newSurgeryName: string = "";
    duplicateError: string = "";

    constructor() {
        makeObservable(this, {
            hasSurgicalHistory: observable,
            surgeries: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newSurgeryName: observable,
            duplicateError: observable,
            setHasSurgicalHistory: action,
            updateSurgeryOption: action,
            updateSurgeryNotes: action,
            updateSurgeryRisk: action,
            updateSurgeryPlanOfManagement: action,
            setActiveTab: action,
            saveSurgicalHistory: action,
            loadSavedRecords: action,
            setNewSurgeryName: action,
            addCustomSurgery: action,
             clearAllRecords: action,
        });
        this.initializeSurgeries();
    }

    initializeSurgeries() {
        const surgeryList = surgeriesData.surgeries;
        
        this.surgeries = surgeryList.map(item => ({
            surgery: item.name,
            type: item.type as "options" | "yesno",
            selectedOption: "No",
            notes: "",
            risk: "No",
            planOfManagement: "",
        }));
    }

    setHasSurgicalHistory(value: boolean) {
        this.hasSurgicalHistory = value;
    }

    updateSurgeryOption(index: number, option: string) {
        this.surgeries[index].selectedOption = option;
        
        if (option === "No") {
            this.surgeries[index].notes = "";
            this.surgeries[index].risk = "No";
            this.surgeries[index].planOfManagement = "";
        }
    }

    updateSurgeryNotes(index: number, value: string) {
        this.surgeries[index].notes = value;
    }

    updateSurgeryRisk(index: number, risk: "Yes" | "No") {
        this.surgeries[index].risk = risk;
    }

    updateSurgeryPlanOfManagement(index: number, value: string) {
        this.surgeries[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    saveSurgicalHistory() {
        this.isSaving = true;

        try {
            const activeSurgeries = this.surgeries.filter(s => s.selectedOption !== "No");

            const newRecord: SavedSurgicalHistory = {
                id: Date.now().toString(),
                date: new Date(),
                hasSurgicalHistory: this.hasSurgicalHistory!,
                surgeries: activeSurgeries.map(s => ({ ...s })),
            };

            this.savedRecords.unshift(newRecord);

            console.log("Successfully saved surgical history:", newRecord);

            this.resetForm();

            return true;
        } catch (error) {
            console.error("Failed to save surgical history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        this.initializeSurgeries();
        this.newSurgeryName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('surgicalHistoryRecords');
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

    setNewSurgeryName(name: string) {
        this.newSurgeryName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomSurgery() {
        if (this.newSurgeryName.trim()) {
            const existingSurgery = this.surgeries.find(
                s => s.surgery.toLowerCase() === this.newSurgeryName.trim().toLowerCase()
            );

            if (existingSurgery) {
                this.duplicateError = `"${existingSurgery.surgery}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newSurgery: SurgeryEntry = {
                surgery: this.newSurgeryName.trim(),
                type: "yesno",
                selectedOption: "No",
                notes: "",
                risk: "No",
                planOfManagement: "",
            };
            this.surgeries.push(newSurgery);
            this.newSurgeryName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }
    clearAllRecords() {
    this.savedRecords = [];
    localStorage.removeItem('surgicalHistoryRecords');
}
    mount() {
        this.loadSavedRecords();
    }

    unmount() {
        try {
            localStorage.setItem('surgicalHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}