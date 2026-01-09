import { makeObservable, observable, action, runInAction } from "mobx";
import surgeriesData from "./surgeries.json";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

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

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        // Build surgeries description from data
        const surgeriesDescription = this.surgeries
            .map(item => `- ${item.surgery}: "Yes" or "No"`)
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their surgical history. Extract the relevant surgeries from their speech.

Available surgeries:
${surgeriesDescription}

For each surgery mentioned, extract:
- surgery: The surgery name (must match one from the list above)
- hadSurgery: "Yes" or "No" 
- notes: Any additional notes mentioned
- risk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "surgeries": {
        "<surgery_name>": {
            "hadSurgery": "Yes" | "No",
            "notes": "<any notes>",
            "risk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}

Example: If user says "I had an appendectomy in 2019 and it was a risk factor":
{
    "surgeries": {
        "Appendectomy": {
            "hadSurgery": "Yes",
            "notes": "2019",
            "risk": "Yes",
            "planOfManagement": ""
        }
    }
}

Only include surgeries that are mentioned. Use empty strings for missing optional fields.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[SurgicalHistoryStore] Received transcription data:", data);
        
        const surgeries = data.surgeries as JsonObject | undefined;
        if (!surgeries || typeof surgeries !== 'object') {
            logger.warn("[SurgicalHistoryStore] No surgeries found in transcription data");
            return;
        }

        runInAction(() => {
            // Auto-set hasSurgicalHistory to true if we got any data
            this.hasSurgicalHistory = true;

            // Process each surgery from the transcription
            for (const [surgeryName, surgeryData] of Object.entries(surgeries)) {
                if (!surgeryData || typeof surgeryData !== 'object') continue;

                const surgeryIndex = this.surgeries.findIndex(
                    s => s.surgery.toLowerCase() === surgeryName.toLowerCase()
                );
                
                if (surgeryIndex === -1) {
                    logger.warn(`[SurgicalHistoryStore] Unknown surgery: ${surgeryName}`);
                    continue;
                }

                const surg = surgeryData as JsonObject;
                const surgery = this.surgeries[surgeryIndex];

                // Set the selected option
                if (surg.hadSurgery === 'Yes') {
                    surgery.selectedOption = 'Yes';
                } else if (surg.hadSurgery === 'No') {
                    surgery.selectedOption = 'No';
                }

                // Set other fields only if surgery is Yes
                if (surgery.selectedOption === 'Yes') {
                    if (surg.notes && typeof surg.notes === 'string') {
                        surgery.notes = surg.notes;
                    }
                    if (surg.risk === 'Yes' || surg.risk === 'No') {
                        surgery.risk = surg.risk;
                    }
                    if (surg.planOfManagement && typeof surg.planOfManagement === 'string') {
                        surgery.planOfManagement = surg.planOfManagement;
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
            localStorage.setItem('surgicalHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}