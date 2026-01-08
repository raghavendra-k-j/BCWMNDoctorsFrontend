import { makeObservable, observable, action } from "mobx";
import diseasesData from "./diseases.json";

export interface DiseaseEntry {
    disease: string;
    type: "options" | "yesno";
    selectedOption: string;
    since: string;
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
}

export interface SavedPastHistory {
    id: string;
    date: Date;
    hasPastHistory: boolean;
    diseases: DiseaseEntry[];
}

export class PastHistoryStore {
    hasPastHistory: boolean | null = null;  // ✅ ADD THIS
    diseases: DiseaseEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedPastHistory[] = [];
    isSaving: boolean = false;
    newDiseaseName: string = "";
    duplicateError: string = "";

    constructor() {
        makeObservable(this, {
            hasPastHistory: observable,  // ✅ ADD THIS
            diseases: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newDiseaseName: observable,
            duplicateError: observable,
            setHasPastHistory: action,  // ✅ ADD THIS
            updateDiseaseOption: action,
            updateDiseaseSince: action,
            updateDiseaseNotes: action,
            updateDiseaseIsRisk: action,
            updateDiseasePlanOfManagement: action,
            setActiveTab: action,
            savePastHistory: action,
            loadSavedRecords: action,
            setNewDiseaseName: action,
            addCustomDisease: action,
             clearAllRecords: action,
        });
        this.initializeDiseases();
    }

    initializeDiseases() {
        const diseaseList = diseasesData.diseases;
        
        this.diseases = diseaseList.map(item => ({
            disease: item.name,
            type: item.type as "options" | "yesno",
           selectedOption: item.type === "options" ? "" : "No",
            since: "",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
        }));
    }

    setHasPastHistory(value: boolean) {  // ✅ ADD THIS METHOD
        this.hasPastHistory = value;
    }

    updateDiseaseOption(index: number, option: string) {
        this.diseases[index].selectedOption = option;
        
       if (option === "" || option === "No")  {
            this.diseases[index].since = "";
            this.diseases[index].notes = "";
            this.diseases[index].isRisk = "No";
            this.diseases[index].planOfManagement = "";
        }
    }

    updateDiseaseSince(index: number, value: string) {
        this.diseases[index].since = value;
    }

    updateDiseaseNotes(index: number, value: string) {
        this.diseases[index].notes = value;
    }

    updateDiseaseIsRisk(index: number, risk: "Yes" | "No") {
        this.diseases[index].isRisk = risk;
    }

    updateDiseasePlanOfManagement(index: number, value: string) {
        this.diseases[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    savePastHistory() {
        this.isSaving = true;

        try {
            const activeDiseases = this.diseases.filter(d => d.selectedOption !== "" && d.selectedOption !== "No");

            const newRecord: SavedPastHistory = {
                id: Date.now().toString(),
                date: new Date(),
                hasPastHistory: this.hasPastHistory!,
                diseases: activeDiseases.map(d => ({ ...d })),
            };

            this.savedRecords.unshift(newRecord);

            console.log("Successfully saved past history:", newRecord);

            this.resetForm();

            return true;
        } catch (error) {
            console.error("Failed to save past history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        this.initializeDiseases();
        this.newDiseaseName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('pastHistoryRecords');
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

    setNewDiseaseName(name: string) {
        this.newDiseaseName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomDisease() {
        if (this.newDiseaseName.trim()) {
            const existingDisease = this.diseases.find(
                d => d.disease.toLowerCase() === this.newDiseaseName.trim().toLowerCase()
            );

            if (existingDisease) {
                this.duplicateError = `"${existingDisease.disease}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newDisease: DiseaseEntry = {
                disease: this.newDiseaseName.trim(),
                type: "yesno",
                selectedOption: "No",
                since: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
            };
            this.diseases.push(newDisease);
            this.newDiseaseName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }
    clearAllRecords() {
    this.savedRecords = [];
    localStorage.removeItem('pastHistoryRecords');
}

    mount() {
        this.loadSavedRecords();
    }

    unmount() {
        try {
            localStorage.setItem('pastHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}