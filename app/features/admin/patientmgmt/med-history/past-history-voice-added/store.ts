import { makeObservable, observable, action, computed, runInAction } from 'mobx';
import { getPastHistoryMaster } from '@/domain/med-history/services/past-history-service';
import type { PastHistoryMaster } from '@/domain/med-history/models/past-history';
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

export interface ConditionOption {
    key: string;
    label: string;
}

export interface DiseaseEntry {
    key: string;
    label: string;
    options: ConditionOption[];
    selectedOption: string | null;
    since: string;
    notes: string;
    isRisk: 'Yes' | 'No' | null;
    planOfManagement: string;
}

export interface SavedPastHistory {
    id: string;
    date: Date;
    hasPastHistory: boolean;
    diseases: DiseaseEntry[];
}

export class PastHistoryStore {
    isLoading = false;
    loadError: string | null = null;
    masterData: PastHistoryMaster = [];

    hasPastHistory: boolean | null = null;
    diseases: DiseaseEntry[] = [];
    activeTab: 'ADD' | 'LIST' = 'ADD';
    savedRecords: SavedPastHistory[] = [];
    isSaving = false;
    newDiseaseName = '';
    duplicateError = '';

    constructor() {
        makeObservable(this, {
            isLoading: observable,
            loadError: observable,
            masterData: observable,
            hasPastHistory: observable,
            diseases: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newDiseaseName: observable,
            duplicateError: observable,
            activeCount: computed,
            setHasPastHistory: action,
            updateDiseaseOption: action,
            updateDiseaseSince: action,
            updateDiseaseNotes: action,
            updateDiseaseIsRisk: action,
            updateDiseasePlanOfManagement: action,
            setActiveTab: action,
            savePastHistory: action,
            setNewDiseaseName: action,
            addCustomDisease: action,
        });
    }

    /**
     * Count of diseases where an option other than 'none' is selected
     */
    get activeCount(): number {
        return this.diseases.filter(d => d.selectedOption && d.selectedOption !== 'none').length;
    }

    /**
     * Check if a disease entry is considered "active" (has a condition selected)
     */
    isDiseaseActive(entry: DiseaseEntry): boolean {
        return entry.selectedOption !== null && entry.selectedOption !== 'none';
    }

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
    }

    updateDiseaseOption(index: number, optionKey: string) {
        const entry = this.diseases[index];
        entry.selectedOption = optionKey || null;
        
        // Reset dependent fields when selecting 'none'
        if (optionKey === 'none' || !optionKey) {
            entry.since = '';
            entry.isRisk = null;
            entry.planOfManagement = '';
        }
    }

    updateDiseaseSince(index: number, value: string) {
        this.diseases[index].since = value;
    }

    updateDiseaseNotes(index: number, value: string) {
        this.diseases[index].notes = value;
    }

    updateDiseaseIsRisk(index: number, isRisk: 'Yes' | 'No' | null) {
        this.diseases[index].isRisk = isRisk;
    }

    updateDiseasePlanOfManagement(index: number, value: string) {
        this.diseases[index].planOfManagement = value;
    }

    setActiveTab(tab: 'ADD' | 'LIST') {
        this.activeTab = tab;
    }

    savePastHistory() {
        this.isSaving = true;

        try {
            // Only save diseases that have a selection
            const activeDiseases = this.diseases.filter(d => d.selectedOption !== null);
            const newRecord: SavedPastHistory = {
                id: Date.now().toString(),
                date: new Date(),
                hasPastHistory: this.hasPastHistory!,
                diseases: activeDiseases.map(d => ({ ...d })),
            };

            this.savedRecords.unshift(newRecord);
            this.resetForm();
            return true;
        } catch (error) {
            console.error('Failed to save past history:', error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        this.initializeDiseases();
        this.newDiseaseName = '';
        this.duplicateError = '';
    }

    setNewDiseaseName(name: string) {
        this.newDiseaseName = name;
        if (this.duplicateError) {
            this.duplicateError = '';
        }
    }

    addCustomDisease() {
        if (!this.newDiseaseName.trim()) return false;

        const existing = this.diseases.find(
            d => d.label.toLowerCase() === this.newDiseaseName.trim().toLowerCase()
        );

        if (existing) {
            this.duplicateError = `"${existing.label}" is already in the list`;
            setTimeout(() => {
                this.duplicateError = '';
            }, 3000);
            return false;
        }

        // Custom diseases have simple Yes/No options
        const newDisease: DiseaseEntry = {
            key: `custom_${Date.now()}`,
            label: this.newDiseaseName.trim(),
            options: [
                { key: 'none', label: 'No' },
                { key: 'yes', label: 'Yes' },
            ],
            selectedOption: null,
            since: '',
            notes: '',
            isRisk: null,
            planOfManagement: '',
        };
        this.diseases.push(newDisease);
        this.newDiseaseName = '';
        this.duplicateError = '';
        return true;
    }

    private initializeDiseases() {
        this.diseases = this.masterData.map(item => ({
            key: item.key,
            label: item.label,
            options: item.options,
            selectedOption: null,
            since: '',
            notes: '',
            isRisk: null,
            planOfManagement: '',
        }));
    }

    private async loadMasterData() {
        this.isLoading = true;
        this.loadError = null;

        const result = await getPastHistoryMaster();

        runInAction(() => {
            if (result.isData()) {
                this.masterData = result.getData();
                this.initializeDiseases();
            } else {
                this.loadError = result.getError().message;
            }
            
            this.isLoading = false;
        });
    }

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format,
     * including the master data options for each disease.
     */
    getTranscriptionPrompt(): string {
        // Build options description from master data
        const diseasesDescription = this.masterData.map(item => {
            const optionsStr = item.options
                .filter(opt => opt.key !== 'none')
                .map(opt => `"${opt.key}" (${opt.label})`)
                .join(', ');
            return `- ${item.key} (${item.label}): Valid options are ${optionsStr}`;
        }).join('\n');

        return `You are a medical form-filling assistant. The user will describe their past medical history. Extract the relevant conditions from their speech.

Available conditions and their options:
${diseasesDescription}

For each condition mentioned, return the matching option key. If a condition is not mentioned or explicitly denied, use "none".

Also extract:
- since: Year or duration (e.g., "2020", "5 years")
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if the condition is a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<disease_key>": {
            "option": "<option_key>",
            "since": "<year or duration>",
            "notes": "<any notes>",
            "isRisk": "Yes" | "No" | null,
            "planOfManagement": "<treatment plan>"
        }
    }
}

Example: If user says "I have Type 2 diabetes since 2018 and it's a risk factor, I'm on Metformin":
{
    "conditions": {
        "diabetes": {
            "option": "type_2",
            "since": "2018",
            "notes": "",
            "isRisk": "Yes",
            "planOfManagement": "Metformin"
        }
    }
}

Only include conditions that are mentioned. Use empty strings for missing optional fields.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PastHistoryStore] Received transcription data:", data);
        
        const conditions = data.conditions as JsonObject | undefined;
        if (!conditions || typeof conditions !== 'object') {
            logger.warn("[PastHistoryStore] No conditions found in transcription data");
            return;
        }

        runInAction(() => {
            // Auto-set hasPastHistory to true if we got any data
            this.hasPastHistory = true;

            // Process each condition from the transcription
            for (const [diseaseKey, conditionData] of Object.entries(conditions)) {
                if (!conditionData || typeof conditionData !== 'object') continue;

                const diseaseIndex = this.diseases.findIndex(d => d.key === diseaseKey);
                if (diseaseIndex === -1) {
                    logger.warn(`[PastHistoryStore] Unknown disease key: ${diseaseKey}`);
                    continue;
                }

                const cond = conditionData as JsonObject;
                const disease = this.diseases[diseaseIndex];

                // Set the selected option
                if (cond.option && typeof cond.option === 'string') {
                    const optionExists = disease.options.some(opt => opt.key === cond.option);
                    if (optionExists) {
                        disease.selectedOption = cond.option as string;
                    } else {
                        logger.warn(`[PastHistoryStore] Unknown option "${cond.option}" for ${diseaseKey}`);
                    }
                }

                // Set other fields
                if (cond.since && typeof cond.since === 'string') {
                    disease.since = cond.since;
                }
                if (cond.notes && typeof cond.notes === 'string') {
                    disease.notes = cond.notes;
                }
                if (cond.isRisk === 'Yes' || cond.isRisk === 'No') {
                    disease.isRisk = cond.isRisk;
                }
                if (cond.planOfManagement && typeof cond.planOfManagement === 'string') {
                    disease.planOfManagement = cond.planOfManagement;
                }
            }
        });
    }
    //endregion

    mount() {
        this.loadMasterData();
    }

    unmount() {
        // Cleanup if needed
    }
}
