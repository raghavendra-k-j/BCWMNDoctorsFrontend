import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    PastHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/past-history-service';

export interface DiseaseEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    disease: string;
    type: "single" | "multi" | "text";
    inputType: string;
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
    
    patientId: string | number = ""; // ✅ Changed to string | number with empty default
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Past';
    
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
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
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
            clearForm: action,
            loadRecordForEditing: action,
        });
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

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
        // Find and store the "No Past History" entry (with null safety)
        this.noPastHistoryEntry = masterData.find(
            item => item?.name?.toLowerCase() === "no past history"
        ) || null;

        // Filter out the "No Past History" entry and null names from displayed diseases
        const actualDiseases = masterData.filter(
            item => item?.name && item.name.toLowerCase() !== "no past history"
        );

        // Sort by display order
        const sortedData = [...actualDiseases].sort((a, b) => a.displayOrder - b.displayOrder);

        // Create unique disease entries using medicalHistoryMasterId as key
        const diseaseMap = new Map<number, DiseaseEntry>();

        sortedData.forEach(item => {
            // Skip if we already have this disease or if name is null/undefined
            if (diseaseMap.has(item.medicalHistoryMasterId) || !item.name) {
                return;
            }

            const options = item.options ? item.options.split(',').map(opt => opt.trim()) : [];
            const isMultiSelect = item.inputType?.toLowerCase() === "multi select";
            const isSingleSelect = item.inputType?.toLowerCase() === "single select";

            const defaultOption = options.includes("No") ? "No" : options[0] || "";

            diseaseMap.set(item.medicalHistoryMasterId, {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                disease: item.name,
                type: isMultiSelect ? "multi" : isSingleSelect ? "single" : "text",
                inputType: item.inputType || "Single Select",
                options: options,
                selectedOption: isMultiSelect ? [] : defaultOption,
                since: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            });
        });

        this.diseases = Array.from(diseaseMap.values());

        logger.debug("[PastHistoryStore] Initialized diseases from API:", this.diseases.length, "unique diseases");
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
        logger.warn("[PastHistoryStore] Cannot load patient data: invalid patientId");
        return;
    }

    runInAction(() => {
        this.isLoading = true;
    });

        const result = await PastHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                if (patientData.length > 0) {
                    const recordsMap = new Map<number, any[]>();
                    
                    patientData.forEach(item => {
                        if (!recordsMap.has(item.medicalHistoryDataId)) {
                            recordsMap.set(item.medicalHistoryDataId, []);
                        }
                        recordsMap.get(item.medicalHistoryDataId)!.push(item);
                    });
                    
                    this.savedRecords = Array.from(recordsMap.entries()).map(([id, items]) => {
                        const firstItem = items[0];
                        
                        return {
                            id: id.toString(),
                            date: new Date(firstItem.updatedAt || firstItem.createdAt || new Date()),
                            hasPastHistory: true,
                            diseases: items
                                .filter(item => item.medicalHistoryMasterId !== this.noPastHistoryEntry?.medicalHistoryMasterId)
                                .map(item => {
                                    const masterItem = this.diseases.find(
                                        d => d.medicalHistoryMasterId === item.medicalHistoryMasterId
                                    );

                                    const selectedOptions = item.meddSelectedOption?.split(",").map((s: string) => s.trim()) || [];
                                    const isMultiSelect = masterItem?.inputType?.toLowerCase() === "multi select";

                                    return {
                                        medicalHistoryMasterId: item.medicalHistoryMasterId,
                                        medicalHistoryDataId: item.medicalHistoryDataId,
                                        disease: masterItem?.disease || "Unknown",
                                        type: masterItem?.type || "single",
                                        inputType: masterItem?.inputType || "Single Select",
                                        options: masterItem?.options || [],
                                        selectedOption: isMultiSelect ? selectedOptions : (item.meddSelectedOption || ""),
                                        since: item.meddSince || "",
                                        notes: item.meddNotes || "",
                                        isRisk: item.meddIsRisk ? "Yes" : "No",
                                        planOfManagement: item.meddPlanOfManagement || "",
                                        displayOrder: masterItem?.displayOrder || 999
                                    };
                                })
                        };
                    });
                    
                    logger.info("[PastHistoryStore] Loaded patient data from backend:", this.savedRecords.length, "records");
                } else {
                    logger.info("[PastHistoryStore] No patient data found in backend");
                }
            } else {
                logger.warn("[PastHistoryStore] Failed to load patient data:", result.getError().message);
                logger.info("[PastHistoryStore] Keeping existing records:", this.savedRecords.length);
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedPastHistory) {
        this.editingRecordId = record.id;
        this.hasPastHistory = record.hasPastHistory;
        
        // Reset all diseases to default first
        this.diseases.forEach(disease => {
            const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
            disease.selectedOption = isMultiSelect ? [] : "";
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
            disease.medicalHistoryDataId = undefined;
        });

        // Load the saved values
        record.diseases.forEach(savedDisease => {
            const diseaseIndex = this.diseases.findIndex(
                d => d.medicalHistoryMasterId === savedDisease.medicalHistoryMasterId
            );
            
            if (diseaseIndex !== -1) {
                this.diseases[diseaseIndex] = { ...savedDisease };
            } else {
                // This was a custom disease, add it back
                this.diseases.push({ ...savedDisease });
            }
        });

        this.activeTab = "ADD";
        
        logger.debug("[PastHistoryStore] Loaded record for editing:", record.id);
    }

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
        
        // If user clicks "No", reset all form fields
        if (value === false) {
            this.diseases.forEach(disease => {
                const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
                disease.selectedOption = isMultiSelect ? [] : "";
                disease.since = "";
                disease.notes = "";
                disease.isRisk = "No";
                disease.planOfManagement = "";
                disease.medicalHistoryDataId = undefined;
            });
            
            this.newDiseaseName = "";
            this.duplicateError = "";
        }
    }

    updateDiseaseOption(index: number, option: string | string[]) {
        const disease = this.diseases[index];
        if (!disease) return;
        
        disease.selectedOption = option;
        
        const isEmpty = Array.isArray(option) 
            ? option.length === 0 
            : (option === "" || option === "No");
        
        if (isEmpty) {
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
        }
    }

    updateDiseaseSince(index: number, value: string) {
        if (this.diseases[index]) {
            this.diseases[index].since = value;
        }
    }

    updateDiseaseNotes(index: number, value: string) {
        if (this.diseases[index]) {
            this.diseases[index].notes = value;
        }
    }

    updateDiseaseIsRisk(index: number, risk: "Yes" | "No") {
        if (this.diseases[index]) {
            this.diseases[index].isRisk = risk;
        }
    }

    updateDiseasePlanOfManagement(index: number, value: string) {
        if (this.diseases[index]) {
            this.diseases[index].planOfManagement = value;
        }
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    async savePastHistory() {
        this.isSaving = true;

        try {
            const activeDiseases = this.diseases.filter(d => {
                if (Array.isArray(d.selectedOption)) {
                    return d.selectedOption.length > 0;
                }
                return d.selectedOption !== "" && d.selectedOption !== "No";
            });

            if (activeDiseases.length === 0 && this.hasPastHistory !== false) {
                logger.warn("[PastHistoryStore] No active diseases to save");
                runInAction(() => {
                    this.loadError = "Please select at least one condition or mark 'No Past History'";
                });
                return false;
            }

            const isEditing = this.editingRecordId !== null;
            
            const backendPayload: MedicalHistoryDataPayload[] = activeDiseases.map(d => {
                const selectedOptionStr = Array.isArray(d.selectedOption)
                    ? d.selectedOption.join(", ")
                    : d.selectedOption;

                return {
                    medicalHistoryDataId: d.medicalHistoryDataId || 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: d.medicalHistoryMasterId,
                    meddSelectedOption: selectedOptionStr,
                    meddSince: d.since || "",
                    meddIsRisk: d.isRisk === "Yes",
                    meddNotes: d.notes || "",
                    meddPlanOfManagement: d.planOfManagement || "",
                    meddComments: ""
                };
            });

            if (this.noPastHistoryEntry && this.hasPastHistory === false) {
                backendPayload.push({
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: this.noPastHistoryEntry.medicalHistoryMasterId,
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                });
            }

            let result;
            if (isEditing) {
                result = await PastHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    backendPayload
                );
            } else {
                result = await PastHistoryService.save(backendPayload);
            }

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.editingRecordId = null;
            });
            
            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                const mappedDiseases: DiseaseEntry[] = saveResponse
                    .map((responseItem: any, index: number) => {
                        const originalDisease = activeDiseases[index];
                        
                        if (!originalDisease) {
                            return null;
                        }

                        return {
                            medicalHistoryMasterId: originalDisease.medicalHistoryMasterId,
                            medicalHistoryDataId: responseItem.medicalHistoryDataId,
                            disease: originalDisease.disease,
                            type: originalDisease.type,
                            inputType: originalDisease.inputType,
                            options: originalDisease.options,
                            selectedOption: originalDisease.selectedOption,
                            since: responseItem.meddSince || originalDisease.since || "",
                            notes: responseItem.meddNotes || originalDisease.notes || "",
                            isRisk: responseItem.meddIsRisk ? "Yes" : "No",
                            planOfManagement: responseItem.meddPlanOfManagement || originalDisease.planOfManagement || "",
                            displayOrder: originalDisease.displayOrder
                        };
                    })
                    .filter((item): item is DiseaseEntry => item !== null);
                
                if (mappedDiseases.length > 0) {
                    const savedRecord: SavedPastHistory = {
                        id: saveResponse[0].medicalHistoryDataId?.toString() || Date.now().toString(),
                        date: new Date(),
                        hasPastHistory: true,
                        diseases: mappedDiseases
                    };
                    
                    runInAction(() => {
                        if (isEditing && this.editingRecordId) {
                            const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                            if (recordIndex !== -1) {
                                this.savedRecords[recordIndex] = savedRecord;
                            } else {
                                this.savedRecords.unshift(savedRecord);
                            }
                        } else {
                            this.savedRecords.unshift(savedRecord);
                        }
                    });
                }
            }
            
            runInAction(() => {
                this.diseases.forEach(disease => {
                    const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
                    disease.selectedOption = isMultiSelect ? [] : "";
                    disease.since = "";
                    disease.notes = "";
                    disease.isRisk = "No";
                    disease.planOfManagement = "";
                    disease.medicalHistoryDataId = undefined;
                });
                
                this.newDiseaseName = "";
                this.duplicateError = "";
                this.editingRecordId = null;
                this.hasPastHistory = null;
                
                this.setActiveTab("LIST");
            });
            
            return true;

        } catch (error) {
            logger.error("[PastHistoryStore] Failed to save:", error);
            runInAction(() => {
                this.loadError = error instanceof Error ? error.message : "Failed to save";
            });
            return false;
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }

    async resetForm() {
        runInAction(() => {
            this.diseases.forEach(disease => {
                const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
                disease.selectedOption = isMultiSelect ? [] : "";
                disease.since = "";
                disease.notes = "";
                disease.isRisk = "No";
                disease.planOfManagement = "";
                disease.medicalHistoryDataId = undefined;
            });
            
            this.newDiseaseName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasPastHistory = null;
        });
    }

    async clearForm() {
        await this.resetForm();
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
                d => d.disease?.toLowerCase() === this.newDiseaseName.trim().toLowerCase()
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
                medicalHistoryDataId: undefined,
                disease: this.newDiseaseName.trim(),
                type: "single",
                inputType: "Single Select",
                options: ["Select", "Yes", "No"],
                selectedOption: "",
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
    }

    getTranscriptionPrompt(): string {
        const diseasesDescription = this.diseases
            .map(item => {
                const isMulti = item.inputType?.toLowerCase() === "multi select";
                const optionsStr = item.options.join(', ');
                return `- ${item.disease}: Options are [${optionsStr}]${isMulti ? " (can select multiple)" : ""}`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their past medical history. Extract the relevant conditions from their speech.

Available diseases:
${diseasesDescription}

For each disease mentioned, extract:
- disease: The disease name (must match one from the list above)
- selectedOption: For single select use one option (e.g., "Yes"), for multi select use array of options (e.g., ["Option1", "Option2"])
- since: Year or duration (e.g., "2020", "5 years")
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "diseases": {
        "<disease_name>": {
            "selectedOption": "<single option>" or ["<option1>", "<option2>"],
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
                    d => d.disease?.toLowerCase() === diseaseName.toLowerCase()
                );
                
                if (diseaseIndex === -1) {
                    logger.warn(`[PastHistoryStore] Unknown disease: ${diseaseName}`);
                    continue;
                }

                const dis = diseaseData as JsonObject;
                const disease = this.diseases[diseaseIndex];

                if (dis.selectedOption) {
                    if (Array.isArray(dis.selectedOption)) {
                        disease.selectedOption = dis.selectedOption;
                    } else if (typeof dis.selectedOption === 'string') {
                        disease.selectedOption = dis.selectedOption;
                    }
                }

                const hasSelection = Array.isArray(disease.selectedOption)
                    ? disease.selectedOption.length > 0
                    : disease.selectedOption !== "" && disease.selectedOption !== "No";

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

    async mount(
       patientId: string | number, 
        facilityId: number = 1, 
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'Past'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        await this.loadMasterData();
    }

    unmount() {
        // Nothing to do on unmount
    }
}