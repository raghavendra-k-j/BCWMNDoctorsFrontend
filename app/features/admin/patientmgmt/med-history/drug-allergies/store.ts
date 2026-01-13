import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { DrugAllergiesService, type MedicalHistoryMasterItem } from './services/drug-allergies-service';

export interface AllergyEntry {
    medicalHistoryMasterId: number; // ✅ NEW: ID from API
    allergen: string;
    type: "yesno";
    status: "No" | "Yes";
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number; // ✅ NEW: For sorting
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
    isLoading: boolean = false; // ✅ NEW
    loadError: string | null = null; // ✅ NEW
    
    // ✅ NEW: Store the "No Drug Allergies" meta entry separately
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
        });
    }

    // ✅ NEW: Load master data from API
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

    // ✅ NEW: Initialize allergies from API response
    private initializeAllergiesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        // ✅ STEP 1: Extract "No Drug Allergies" meta entry
        this.noDrugAllergiesEntry = masterData.find(
            item => item.name.toLowerCase() === "no drug allergies" || 
                    item.name.toLowerCase() === "no known drug allergies"
        ) || null;

        // ✅ STEP 2: Filter out "No Drug Allergies" from allergies list
        const actualAllergies = masterData.filter(
            item => item.name.toLowerCase() !== "no drug allergies" && 
                    item.name.toLowerCase() !== "no known drug allergies"
        );

        // ✅ STEP 3: Sort by displayOrder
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

        logger.debug("[DrugAllergiesStore] Initialized allergies from API (No Drug Allergies excluded):", this.allergies);
        logger.debug("[DrugAllergiesStore] No Drug Allergies entry stored separately:", this.noDrugAllergiesEntry);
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
            // ✅ STEP 1: Get active allergies
            const activeAllergies = this.allergies.filter(a => a.status === "Yes");

            // ✅ STEP 2: Prepare data to save to backend
            const dataToSave = {
                hasDrugAllergies: this.hasDrugAllergies!,
                allergies: activeAllergies.map(a => ({ ...a })),
                // ✅ STEP 3: Include "No Drug Allergies" meta entry for backend
                noDrugAllergies: this.noDrugAllergiesEntry ? {
                    medicalHistoryMasterId: this.noDrugAllergiesEntry.medicalHistoryMasterId,
                    selectedOption: this.hasDrugAllergies ? "No" : "Yes"
                } : null
            };

            logger.debug("[DrugAllergiesStore] Saving drug allergies:", dataToSave);

            // ✅ STEP 4: TODO - Send to backend API
            // await DrugAllergiesService.save(patientId, dataToSave);

            // ✅ STEP 5: Save to localStorage for LIST tab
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

    async resetForm() {
        await this.loadMasterData();
        this.newAllergenName = "";
        this.duplicateError = "";
    }

    async clearForm() {
        await this.loadMasterData();
        this.newAllergenName = "";
        this.duplicateError = "";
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
                medicalHistoryMasterId: 0, // Custom entry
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
}

Example: If user says "I'm allergic to penicillin, it causes severe rash and is life-threatening. I must avoid all penicillin antibiotics":
{
    "allergies": {
        "Penicillin": {
            "status": "Yes",
            "notes": "Severe rash",
            "isRisk": "Yes",
            "planOfManagement": "Avoid all penicillin antibiotics"
        }
    }
}

Another example: If user says "I have a mild allergy to aspirin, causes stomach upset":
{
    "allergies": {
        "Aspirin": {
            "status": "Yes",
            "notes": "Stomach upset",
            "isRisk": "No",
            "planOfManagement": "Use alternative pain relievers"
        }
    }
}

Only include allergens that are mentioned. Use empty strings for missing optional fields.`;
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
        await this.loadMasterData(); // ✅ Load from API
    }

    unmount() {
        try {
            localStorage.setItem('drugAllergiesRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}