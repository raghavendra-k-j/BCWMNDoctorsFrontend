import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { SurgicalHistoryService, type MedicalHistoryMasterItem } from './services/surgical-history-service';

export interface SurgeryEntry {
    medicalHistoryMasterId: number;
    surgery: string;
    type: "single" | "multi" | "text";
    inputType: "Single Select" | "Multi Select" | "Text";
    options: string[];
    selectedOption: string | string[];
    notes: string;
    risk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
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
    isLoading: boolean = false;
    loadError: string | null = null;
    
    // ✅ NEW: Track if we're editing an existing record
    editingRecordId: string | null = null;
    
    private noSurgicalHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasSurgicalHistory: observable,
            surgeries: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newSurgeryName: observable,
            duplicateError: observable,
            isLoading: observable,
            loadError: observable,
            editingRecordId: observable, // ✅ NEW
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
            clearForm: action,
            loadRecordForEditing: action, // ✅ NEW
        });
    }

    async loadMasterData() {
        this.isLoading = true;
        this.loadError = null;

        const result = await SurgicalHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeSurgeriesFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[SurgicalHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeSurgeriesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noSurgicalHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no surgical history"
        ) || null;

        const actualSurgeries = masterData.filter(
            item => item.name.toLowerCase() !== "no surgical history"
        );

        const sortedData = [...actualSurgeries].sort((a, b) => a.displayOrder - b.displayOrder);

        this.surgeries = sortedData.map(item => {
            const options = item.options.split(',').map(opt => opt.trim());
            const isMultiSelect = item.inputType === "Multi Select";
            const isSingleSelect = item.inputType === "Single Select";

            const defaultOption = options.includes("No") ? "No" : options[0];

            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                surgery: item.name,
                type: isMultiSelect ? "multi" : isSingleSelect ? "single" : "text",
                inputType: item.inputType,
                options: options,
                selectedOption: isMultiSelect ? [] : defaultOption,
                notes: "",
                risk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[SurgicalHistoryStore] Initialized surgeries from API:", this.surgeries);
    }

    // ✅ NEW: Load a saved record into the form for editing
    loadRecordForEditing(record: SavedSurgicalHistory) {
        this.editingRecordId = record.id;
        this.hasSurgicalHistory = record.hasSurgicalHistory;
        
        // ✅ Reset all surgeries to default first
        this.surgeries.forEach(surgery => {
            if (surgery.type === "multi") {
                surgery.selectedOption = [];
            } else {
                const defaultOption = surgery.options.includes("No") ? "No" : surgery.options[0];
                surgery.selectedOption = defaultOption;
            }
            surgery.notes = "";
            surgery.risk = "No";
            surgery.planOfManagement = "";
        });

        // ✅ Load the saved values
        record.surgeries.forEach(savedSurgery => {
            const surgeryIndex = this.surgeries.findIndex(
                s => s.surgery === savedSurgery.surgery
            );
            
            if (surgeryIndex !== -1) {
                this.surgeries[surgeryIndex] = { ...savedSurgery };
            } else {
                // ✅ This was a custom surgery, add it back
                this.surgeries.push({ ...savedSurgery });
            }
        });

        // ✅ Switch to ADD tab so user can see the form
        this.activeTab = "ADD";
        
        logger.debug("[SurgicalHistoryStore] Loaded record for editing:", record.id);
    }

    setHasSurgicalHistory(value: boolean) {
        this.hasSurgicalHistory = value;
    }

    updateSurgeryOption(index: number, option: string | string[]) {
        const surgery = this.surgeries[index];
        surgery.selectedOption = option;
        
        const isEmpty = (() => {
            if (Array.isArray(option)) {
                return option.length === 0;
            }
            const value = option.toLowerCase();
            return value === "" || value === "no";
        })();
        
        if (isEmpty) {
            surgery.notes = "";
            surgery.risk = "No";
            surgery.planOfManagement = "";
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
            const activeSurgeries = this.surgeries.filter(s => {
                if (Array.isArray(s.selectedOption)) {
                    return s.selectedOption.length > 0;
                }
                const value = (s.selectedOption as string).toLowerCase();
                return value !== "" && value !== "no";
            });

            const dataToSave = {
                hasSurgicalHistory: this.hasSurgicalHistory!,
                surgeries: activeSurgeries.map(s => ({ ...s })),
                noSurgicalHistory: this.noSurgicalHistoryEntry ? {
                    medicalHistoryMasterId: this.noSurgicalHistoryEntry.medicalHistoryMasterId,
                    selectedOption: this.hasSurgicalHistory ? "No" : "Yes"
                } : null
            };

            logger.debug("[SurgicalHistoryStore] Saving surgical history:", dataToSave);

            // ✅ Check if we're editing an existing record
            if (this.editingRecordId) {
                // ✅ UPDATE existing record
                const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                if (recordIndex !== -1) {
                    this.savedRecords[recordIndex] = {
                        id: this.editingRecordId,
                        date: this.savedRecords[recordIndex].date, // Keep original date
                        hasSurgicalHistory: this.hasSurgicalHistory!,
                        surgeries: activeSurgeries.map(s => ({ ...s })),
                    };
                    console.log("Successfully updated surgical history record:", this.editingRecordId);
                }
                this.editingRecordId = null; // ✅ Clear editing state
            } else {
                // ✅ CREATE new record
                const newRecord: SavedSurgicalHistory = {
                    id: Date.now().toString(),
                    date: new Date(),
                    hasSurgicalHistory: this.hasSurgicalHistory!,
                    surgeries: activeSurgeries.map(s => ({ ...s })),
                };
                this.savedRecords.unshift(newRecord);
                console.log("Successfully saved new surgical history record:", newRecord);
            }

            this.resetForm();
            
            // ✅ Switch to LIST tab to show the updated/new record
            this.activeTab = "LIST";

            return true;
        } catch (error) {
            console.error("Failed to save surgical history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    async resetForm() {
        await this.loadMasterData();
        this.newSurgeryName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    async clearForm() {
        await this.loadMasterData();
        this.newSurgeryName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('surgicalHistoryRecords');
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
                medicalHistoryMasterId: 0,
                surgery: this.newSurgeryName.trim(),
                type: "single",
                inputType: "Single Select",
                options: ["No", "Yes"],
                selectedOption: "No",
                notes: "",
                risk: "No",
                planOfManagement: "",
                displayOrder: 999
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

    getTranscriptionPrompt(): string {
        const surgeriesDescription = this.surgeries
            .map(item => {
                if (item.options.length > 2) {
                    const optionsStr = item.options.join(', ');
                    return `- ${item.surgery}: Options are [${optionsStr}]`;
                }
                return `- ${item.surgery}: "Yes" or "No"`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their surgical history. Extract the relevant surgeries from their speech.

Available surgeries:
${surgeriesDescription}

For each surgery mentioned, extract:
- surgery: The surgery name (must match one from the list above)
- hadSurgery: "Yes" or "No" or specific option
- notes: Any additional notes mentioned
- risk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "surgeries": {
        "<surgery_name>": {
            "hadSurgery": "Yes" | "No" | "<option>",
            "notes": "<any notes>",
            "risk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[SurgicalHistoryStore] Received transcription data:", data);
        
        const surgeries = data.surgeries as JsonObject | undefined;
        if (!surgeries || typeof surgeries !== 'object') {
            logger.warn("[SurgicalHistoryStore] No surgeries found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasSurgicalHistory = true;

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

                if (surg.hadSurgery && typeof surg.hadSurgery === 'string') {
                    surgery.selectedOption = surg.hadSurgery;
                }

                const hasSelection = Array.isArray(surgery.selectedOption)
                    ? surgery.selectedOption.length > 0
                    : surgery.selectedOption.toLowerCase() !== "no" && surgery.selectedOption !== "";

                if (hasSelection) {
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

    async mount() {
        this.loadSavedRecords();
        await this.loadMasterData();
    }

    unmount() {
        try {
            localStorage.setItem('surgicalHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}