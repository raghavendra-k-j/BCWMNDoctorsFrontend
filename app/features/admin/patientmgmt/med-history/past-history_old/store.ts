import { makeObservable, observable, action } from "mobx";

export interface DiseaseEntry {
    disease: string;
    status: "Yes" | "No" | null;
    since: string;
    notes: string;
    isRisk: "Yes" | "No" | null;
    planOfManagement: string;
}

export interface SavedPastHistory {
    id: string;
    date: Date;
    hasPastHistory: boolean;
    diseases: DiseaseEntry[];
}

export class PastHistoryStore {
    hasPastHistory: boolean | null = null;
    diseases: DiseaseEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    visitMode: "first" | "subsequent" = "first";
    savedRecords: SavedPastHistory[] = [];
    isSaving: boolean = false;
    newDiseaseName: string = "";
    duplicateError: string = "";

    constructor() {
        makeObservable(this, {
            hasPastHistory: observable,
            diseases: observable,
            activeTab: observable,
            visitMode: observable,
            savedRecords: observable,
            isSaving: observable,
            newDiseaseName: observable,
            duplicateError: observable,
            setHasPastHistory: action,
            updateDiseaseStatus: action,
            updateDiseaseSince: action,
            updateDiseaseNotes: action,
            updateDiseaseIsRisk: action,
            updateDiseasePlanOfManagement: action,
            setActiveTab: action,
            setVisitMode: action,
            savePastHistory: action,
            loadSavedRecords: action,
            setNewDiseaseName: action,
            addCustomDisease: action,
        });
        this.initializeDiseases();
    }

    initializeDiseases() {
        const diseaseList = [
            "Diabetes",
            "Hypertension",
            "Thyroid Dysfunction",
            "Migraine",
            "Cardiac",
            "Epilepsy",
            "Asthma",
            "TB",
            "Blood Transfusion",
            "Surgery",
            "Thromboembolism",
        ];
        
        this.diseases = diseaseList.map(disease => ({
            disease,
            status: null,
            since: "",
            notes: "",
            isRisk: null,
            planOfManagement: "",
        }));
    }

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
    }

    updateDiseaseStatus(index: number, status: "Yes" | "No") {
        this.diseases[index].status = status;
        // If status is No, clear dependent fields
        if (status === "No") {
            this.diseases[index].since = "";
            this.diseases[index].isRisk = null;
            this.diseases[index].planOfManagement = "";
        }
    }

    updateDiseaseSince(index: number, value: string) {
        this.diseases[index].since = value;
    }

    updateDiseaseNotes(index: number, value: string) {
        this.diseases[index].notes = value;
    }

    updateDiseaseIsRisk(index: number, isRisk: "Yes" | "No" | null) {
        this.diseases[index].isRisk = isRisk;
    }

    updateDiseasePlanOfManagement(index: number, value: string) {
        this.diseases[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    setVisitMode(mode: "first" | "subsequent") {
        this.visitMode = mode;
    }

    savePastHistory() {
        this.isSaving = true;

        try {
            // Filter only diseases with status selected
            const activeDiseases = this.diseases.filter(d => d.status !== null);

            // Create new saved record with timestamp
            const newRecord: SavedPastHistory = {
                id: Date.now().toString(), // Simple ID generation
                date: new Date(),
                hasPastHistory: this.hasPastHistory!,
                diseases: activeDiseases.map(d => ({ ...d })), // Deep copy
            };

            // Add to saved records
            this.savedRecords.unshift(newRecord); // Add to beginning of array

            // TODO: Add API call here
            // await api.post('/medical-history/past-history', newRecord);

            console.log("Successfully saved past history:", newRecord);

            // Reset form after successful save
            this.resetForm();

            // DON'T switch to LIST tab - stay on ADD tab

            return true;
        } catch (error) {
            console.error("Failed to save past history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        // Don't reset hasPastHistory - keep the form visible
        // Just reset the disease data to allow new entry
        
        // Re-initialize diseases to default state (clears all inputs)
        this.initializeDiseases();
        
        // Clear any custom disease input
        this.newDiseaseName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        // TODO: Load from API
        // const response = await api.get('/medical-history/past-history');
        // this.savedRecords = response.data;

        // For now, load from localStorage if available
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
        // TODO: Add API call to delete
        // await api.delete(`/medical-history/past-history/${id}`);
    }

    setNewDiseaseName(name: string) {
        this.newDiseaseName = name;
        // Clear error when user starts typing again
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomDisease() {
        if (this.newDiseaseName.trim()) {
            // Check if disease already exists (case-insensitive)
            const existingDisease = this.diseases.find(
                d => d.disease.toLowerCase() === this.newDiseaseName.trim().toLowerCase()
            );

            if (existingDisease) {
                // Show error message for duplicate
                this.duplicateError = `"${existingDisease.disease}" is already in the list`;
                // Clear error after 3 seconds
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            // Add new disease
            const newDisease: DiseaseEntry = {
                disease: this.newDiseaseName.trim(),
                status: null,
                since: "",
                notes: "",
                isRisk: null,
                planOfManagement: "",
            };
            this.diseases.push(newDisease);
            this.newDiseaseName = ""; // Clear input
            this.duplicateError = ""; // Clear any error
            return true;
        }
        return false;
    }

    //#region Lifecycle
    mount() {
        // Initialize data loading here
        this.loadSavedRecords();
    }

    unmount() {
        // Save to localStorage before unmounting
        try {
            localStorage.setItem('pastHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
    //#endregion
}