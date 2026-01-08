import { makeObservable, observable, action } from "mobx";
import allergiesData from "./allergies.json";

export interface AllergyEntry {
    allergen: string;
    type: "yesno";
    status: "No" | "Yes";
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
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

    constructor() {
        makeObservable(this, {
            hasDrugAllergies: observable,
            allergies: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newAllergenName: observable,
            duplicateError: observable,
            setHasDrugAllergies: action,
            updateAllergyStatus: action,
            updateAllergyNotes: action,
            updateAllergyIsRisk: action,
            updateAllergyPlanOfManagement: action,
            setActiveTab: action,
            saveDrugAllergies: action,
            loadSavedRecords: action,
            setNewAllergenName: action,
            addCustomAllergen: action,
            clearAllRecords: action,
        });
        this.initializeAllergies();
    }

    initializeAllergies() {
        const allergyList = allergiesData.allergies;
        
        this.allergies = allergyList.map(item => ({
            allergen: item.name,
            type: item.type as "yesno",
            status: "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
        }));
    }

    setHasDrugAllergies(value: boolean) {
        this.hasDrugAllergies = value;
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

    saveDrugAllergies() {
        this.isSaving = true;

        try {
            const activeAllergies = this.allergies.filter(a => a.status === "Yes");

            const newRecord: SavedDrugAllergies = {
                id: Date.now().toString(),
                date: new Date(),
                hasDrugAllergies: this.hasDrugAllergies!,
                allergies: activeAllergies.map(a => ({ ...a })),
            };

            this.savedRecords.unshift(newRecord);

            console.log("Successfully saved drug allergies:", newRecord);

            this.resetForm();

            return true;
        } catch (error) {
            console.error("Failed to save drug allergies:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        this.initializeAllergies();
        this.newAllergenName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('drugAllergiesRecords');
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
                allergen: this.newAllergenName.trim(),
                type: "yesno",
                status: "No",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
            };
            this.allergies.push(newAllergen);
            this.newAllergenName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    clearAllRecords() {
        this.savedRecords = [];
        localStorage.removeItem('drugAllergiesRecords');
    }

    mount() {
        this.loadSavedRecords();
    }

    unmount() {
        try {
            localStorage.setItem('drugAllergiesRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}