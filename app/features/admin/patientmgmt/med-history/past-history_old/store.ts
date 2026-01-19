import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { PastHistoryService, type MedicalHistoryMasterItem } from './services/past-history-service';

export interface DiseaseEntry {
    medicalHistoryMasterId: number;
    disease: string;
    type: "single" | "multi" | "text";
    inputType: "Single Select" | "Multi Select" | "Text";
    options: string[];
    selectedOption: string | string[];
    since: string;
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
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
    isLoading: boolean = false;
    loadError: string | null = null;
    
    // ✅ NEW: Track if we're editing an existing record
    editingRecordId: string | null = null;
    
    private noPastHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasPastHistory: observable,
            diseases: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newDiseaseName: observable,
            duplicateError: observable,
            isLoading: observable,
            loadError: observable,
            editingRecordId: observable, // ✅ NEW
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
            clearForm: action,
            loadRecordForEditing: action, // ✅ NEW
        });
    }

    async loadMasterData() {
        this.isLoading = true;
        this.loadError = null;

        const result = await PastHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeDiseasesFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[PastHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeDiseasesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noPastHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no past history"
        ) || null;

        const actualDiseases = masterData.filter(
            item => item.name.toLowerCase() !== "no past history"
        );

        const sortedData = [...actualDiseases].sort((a, b) => a.displayOrder - b.displayOrder);

        this.diseases = sortedData.map(item => {
            const options = item.options.split(',').map(opt => opt.trim());
            const isMultiSelect = item.inputType === "Multi Select";
            const isSingleSelect = item.inputType === "Single Select";

            const defaultOption = options.includes("No") ? "No" : options[0];

            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                disease: item.name,
                type: isMultiSelect ? "multi" : isSingleSelect ? "single" : "text",
                inputType: item.inputType,
                options: options,
                selectedOption: isMultiSelect ? [] : defaultOption,
                since: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[PastHistoryStore] Initialized diseases from API:", this.diseases);
    }

    // ✅ NEW: Load a saved record into the form for editing
    loadRecordForEditing(record: SavedPastHistory) {
        this.editingRecordId = record.id;
        this.hasPastHistory = record.hasPastHistory;
        
        // ✅ Reset all diseases to default first
        this.diseases.forEach(disease => {
            if (disease.type === "multi") {
                disease.selectedOption = [];
            } else {
                const defaultOption = disease.options.includes("No") ? "No" : disease.options[0];
                disease.selectedOption = defaultOption;
            }
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
        });

        // ✅ Load the saved values
        record.diseases.forEach(savedDisease => {
            const diseaseIndex = this.diseases.findIndex(
                d => d.disease === savedDisease.disease
            );
            
            if (diseaseIndex !== -1) {
                this.diseases[diseaseIndex] = { ...savedDisease };
            } else {
                // ✅ This was a custom disease, add it back
                this.diseases.push({ ...savedDisease });
            }
        });

        // ✅ Switch to ADD tab so user can see the form
        this.activeTab = "ADD";
        
        logger.debug("[PastHistoryStore] Loaded record for editing:", record.id);
    }

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
    }

    updateDiseaseOption(index: number, option: string | string[]) {
        const disease = this.diseases[index];
        disease.selectedOption = option;
        
        const isEmpty = (() => {
            if (Array.isArray(option)) {
                return option.length === 0;
            }
            const value = option.toLowerCase();
            return value === "" || value === "no";
        })();
        
        if (isEmpty) {
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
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
            const activeDiseases = this.diseases.filter(d => {
                if (Array.isArray(d.selectedOption)) {
                    return d.selectedOption.length > 0;
                }
                const value = (d.selectedOption as string).toLowerCase();
                return value !== "" && value !== "no";
            });

            const dataToSave = {
                hasPastHistory: this.hasPastHistory!,
                diseases: activeDiseases.map(d => ({ ...d })),
                noPastHistory: this.noPastHistoryEntry ? {
                    medicalHistoryMasterId: this.noPastHistoryEntry.medicalHistoryMasterId,
                    selectedOption: this.hasPastHistory ? "No" : "Yes"
                } : null
            };

            logger.debug("[PastHistoryStore] Saving past history:", dataToSave);

            // ✅ Check if we're editing an existing record
            if (this.editingRecordId) {
                // ✅ UPDATE existing record
                const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                if (recordIndex !== -1) {
                    this.savedRecords[recordIndex] = {
                        id: this.editingRecordId,
                        date: this.savedRecords[recordIndex].date, // Keep original date
                        hasPastHistory: this.hasPastHistory!,
                        diseases: activeDiseases.map(d => ({ ...d })),
                    };
                    console.log("Successfully updated past history record:", this.editingRecordId);
                }
                this.editingRecordId = null; // ✅ Clear editing state
            } else {
                // ✅ CREATE new record
                const newRecord: SavedPastHistory = {
                    id: Date.now().toString(),
                    date: new Date(),
                    hasPastHistory: this.hasPastHistory!,
                    diseases: activeDiseases.map(d => ({ ...d })),
                };
                this.savedRecords.unshift(newRecord);
                console.log("Successfully saved new past history record:", newRecord);
            }

            this.resetForm();
            
            // ✅ Switch to LIST tab to show the updated/new record
            this.activeTab = "LIST";

            return true;
        } catch (error) {
            console.error("Failed to save past history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    async resetForm() {
        await this.loadMasterData();
        this.newDiseaseName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    async clearForm() {
        await this.loadMasterData();
        this.newDiseaseName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('pastHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.savedRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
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
                medicalHistoryMasterId: 0,
                disease: this.newDiseaseName.trim(),
                type: "single",
                inputType: "Single Select",
                options: ["No", "Yes"],
                selectedOption: "No",
                since: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999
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

    getTranscriptionPrompt(): string {
        const diseasesDescription = this.diseases
            .map(item => {
                if (item.options.length > 2) {
                    const optionsStr = item.options.join(', ');
                    return `- ${item.disease}: Options are [${optionsStr}]`;
                }
                return `- ${item.disease}: "Yes" or "No"`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their past medical history. Extract the relevant conditions from their speech.

Available diseases:
${diseasesDescription}

For each disease mentioned, extract:
- disease: The disease name (must match one from the list above)
- selectedOption: The specific option/condition or "Yes"/"No"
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

Only include diseases that are mentioned. Use empty strings for missing optional fields.`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PastHistoryStore] Received transcription data:", data);
        
        const diseases = data.diseases as JsonObject | undefined;
        if (!diseases || typeof diseases !== 'object') {
            logger.warn("[PastHistoryStore] No diseases found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasPastHistory = true;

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

                if (dis.selectedOption && typeof dis.selectedOption === 'string') {
                    disease.selectedOption = dis.selectedOption;
                }

                const hasSelection = Array.isArray(disease.selectedOption)
                    ? disease.selectedOption.length > 0
                    : disease.selectedOption.toLowerCase() !== "no" && disease.selectedOption !== "";

                if (hasSelection) {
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

    async mount() {
        this.loadSavedRecords();
        await this.loadMasterData();
    }

    unmount() {
        try {
            localStorage.setItem('pastHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}