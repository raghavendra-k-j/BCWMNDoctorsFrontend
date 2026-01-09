import { makeObservable, observable, action, runInAction } from "mobx";
import diseasesData from "./diseases.json";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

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
    hasPastHistory: boolean | null = null;
    diseases: DiseaseEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedPastHistory[] = [];
    isSaving: boolean = false;
    newDiseaseName: string = "";
    duplicateError: string = "";

    constructor() {
        makeObservable(this, {
            hasPastHistory: observable,
            diseases: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newDiseaseName: observable,
            duplicateError: observable,
            setHasPastHistory: action,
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

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
    }

    updateDiseaseOption(index: number, option: string) {
        this.diseases[index].selectedOption = option;
        
        if (option === "" || option === "No") {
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

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        // Build diseases description from data
        const diseasesDescription = this.diseases
            .map(item => {
                if (item.type === "options") {
                    // For diseases with options (like Diabetes), we need to parse from diseases.json
                    const diseaseData = diseasesData.diseases.find(d => d.name === item.disease);
                    if (diseaseData && diseaseData.options) {
                        const optionsStr = diseaseData.options.join(', ');
                        return `- ${item.disease}: Options are [${optionsStr}]`;
                    }
                }
                return `- ${item.disease}: "Yes" or "No"`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their past medical history. Extract the relevant conditions from their speech.

Available diseases:
${diseasesDescription}

For each disease mentioned, extract:
- disease: The disease name (must match one from the list above)
- selectedOption: The specific option/condition (e.g., "Type 2" for Diabetes, or "Yes"/"No" for simple diseases)
- since: Year or duration (e.g., "2020", "5 years")
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "diseases": {
        "<disease_name>": {
            "selectedOption": "<option or Yes/No>",
            "since": "<year or duration>",
            "notes": "<any notes>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}

Example: If user says "I have Type 2 diabetes since 2018 and it's a risk factor, I'm on Metformin":
{
    "diseases": {
        "Diabetes": {
            "selectedOption": "Type 2",
            "since": "2018",
            "notes": "",
            "isRisk": "Yes",
            "planOfManagement": "Metformin"
        }
    }
}

Only include diseases that are mentioned. Use empty strings for missing optional fields.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PastHistoryStore] Received transcription data:", data);
        
        const diseases = data.diseases as JsonObject | undefined;
        if (!diseases || typeof diseases !== 'object') {
            logger.warn("[PastHistoryStore] No diseases found in transcription data");
            return;
        }

        runInAction(() => {
            // Auto-set hasPastHistory to true if we got any data
            this.hasPastHistory = true;

            // Process each disease from the transcription
            for (const [diseaseName, diseaseData] of Object.entries(diseases)) {
                if (!diseaseData || typeof diseaseData !== 'object') continue;

                const diseaseIndex = this.diseases.findIndex(
                    d => d.disease.toLowerCase() === diseaseName.toLowerCase()
                );
                
                if (diseaseIndex === -1) {
                    logger.warn(`[PastHistoryStore] Unknown disease: ${diseaseName}`);
                    continue;
                }

                const dis = diseaseData as JsonObject;
                const disease = this.diseases[diseaseIndex];

                // Set the selected option
                if (dis.selectedOption && typeof dis.selectedOption === 'string') {
                    disease.selectedOption = dis.selectedOption;
                }

                // Set other fields only if disease has a selection
                if (disease.selectedOption && disease.selectedOption !== "" && disease.selectedOption !== "No") {
                    if (dis.since && typeof dis.since === 'string') {
                        disease.since = dis.since;
                    }
                    if (dis.notes && typeof dis.notes === 'string') {
                        disease.notes = dis.notes;
                    }
                    if (dis.isRisk === 'Yes' || dis.isRisk === 'No') {
                        disease.isRisk = dis.isRisk;
                    }
                    if (dis.planOfManagement && typeof dis.planOfManagement === 'string') {
                        disease.planOfManagement = dis.planOfManagement;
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
            localStorage.setItem('pastHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}