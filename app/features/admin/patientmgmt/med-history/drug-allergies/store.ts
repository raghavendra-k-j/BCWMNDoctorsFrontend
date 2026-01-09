import { makeObservable, observable, action, runInAction } from "mobx";
import allergiesData from "./allergies.json";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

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

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        // Build allergies description from data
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

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[DrugAllergiesStore] Received transcription data:", data);
        
        const allergies = data.allergies as JsonObject | undefined;
        if (!allergies || typeof allergies !== 'object') {
            logger.warn("[DrugAllergiesStore] No allergies found in transcription data");
            return;
        }

        runInAction(() => {
            // Auto-set hasDrugAllergies to true if we got any data
            this.hasDrugAllergies = true;

            // Process each allergen from the transcription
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

                // Set the status
                if (allerg.status === 'Yes' || allerg.status === 'No') {
                    allergy.status = allerg.status;
                }

                // Set other fields only if allergy status is Yes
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
    //endregion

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