import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { DrugAllergiesService, type MedicalHistoryMasterItem } from './services/drug-allergies-service';

export interface AllergyEntry {
    medicalHistoryMasterId: number;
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
    
    // ✅ NEW: Track if we're editing an existing record
    editingRecordId: string | null = null;
    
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
            editingRecordId: observable, // ✅ NEW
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
            clearForm: action,
            loadRecordForEditing: action, // ✅ NEW
        });
    }

    async loadMasterData() {
        this.isLoading = true;
        this.loadError = null;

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
            allergen: item.name,
            type: "yesno",
            status: "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: item.displayOrder
        }));

        logger.debug("[DrugAllergiesStore] Initialized allergies from API:", this.allergies);
    }

    // ✅ NEW: Load a saved record into the form for editing
    loadRecordForEditing(record: SavedDrugAllergies) {
        this.editingRecordId = record.id;
        this.hasDrugAllergies = record.hasDrugAllergies;
        
        // ✅ Reset all allergies to default first
        this.allergies.forEach(allergy => {
            allergy.status = "No";
            allergy.notes = "";
            allergy.isRisk = "No";
            allergy.planOfManagement = "";
        });

        // ✅ Load the saved values
        record.allergies.forEach(savedAllergy => {
            const allergyIndex = this.allergies.findIndex(
                a => a.allergen === savedAllergy.allergen
            );
            
            if (allergyIndex !== -1) {
                this.allergies[allergyIndex] = { ...savedAllergy };
            } else {
                // ✅ This was a custom allergen, add it back
                this.allergies.push({ ...savedAllergy });
            }
        });

        // ✅ Switch to ADD tab so user can see the form
        this.activeTab = "ADD";
        
        logger.debug("[DrugAllergiesStore] Loaded record for editing:", record.id);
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

            const dataToSave = {
                hasDrugAllergies: this.hasDrugAllergies!,
                allergies: activeAllergies.map(a => ({ ...a })),
                noDrugAllergies: this.noDrugAllergiesEntry ? {
                    medicalHistoryMasterId: this.noDrugAllergiesEntry.medicalHistoryMasterId,
                    selectedOption: this.hasDrugAllergies ? "No" : "Yes"
                } : null
            };

            logger.debug("[DrugAllergiesStore] Saving drug allergies:", dataToSave);

            // ✅ Check if we're editing an existing record
            if (this.editingRecordId) {
                // ✅ UPDATE existing record
                const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                if (recordIndex !== -1) {
                    this.savedRecords[recordIndex] = {
                        id: this.editingRecordId,
                        date: this.savedRecords[recordIndex].date, // Keep original date
                        hasDrugAllergies: this.hasDrugAllergies!,
                        allergies: activeAllergies.map(a => ({ ...a })),
                    };
                    console.log("Successfully updated drug allergies record:", this.editingRecordId);
                }
                this.editingRecordId = null; // ✅ Clear editing state
            } else {
                // ✅ CREATE new record
                const newRecord: SavedDrugAllergies = {
                    id: Date.now().toString(),
                    date: new Date(),
                    hasDrugAllergies: this.hasDrugAllergies!,
                    allergies: activeAllergies.map(a => ({ ...a })),
                };
                this.savedRecords.unshift(newRecord);
                console.log("Successfully saved new drug allergies record:", newRecord);
            }

            this.resetForm();
            
            // ✅ Switch to LIST tab to show the updated/new record
            this.activeTab = "LIST";

            return true;
        } catch (error) {
            console.error("Failed to save drug allergies:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    async resetForm() {
        await this.loadMasterData();
        this.newAllergenName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    async clearForm() {
        await this.loadMasterData();
        this.newAllergenName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('drugAllergiesRecords');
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

    clearAllRecords() {
        this.savedRecords = [];
        localStorage.removeItem('drugAllergiesRecords');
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

    async mount() {
        this.loadSavedRecords();
        await this.loadMasterData();
    }

    unmount() {
        try {
            localStorage.setItem('drugAllergiesRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}