import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    FamilyHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/family-history-service';

export interface FamilyConditionEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    condition: string;
    inputType: string;
    options: string[];
    selectedOption: string | string[];
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
}

export interface SavedFamilyHistory {
    id: string;
    date: Date;
    hasFamilyHistory: boolean;
    conditions: FamilyConditionEntry[];
}

export class FamilyHistoryStore {
    hasFamilyHistory: boolean | null = null;
    conditions: FamilyConditionEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedFamilyHistory[] = [];
    isSaving: boolean = false;
    newConditionName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    
    patientId: number = 0;
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1; // ✅ NEW: Visit ID for API calls
    visitType: string = 'Fam'; // ✅ NEW: Visit Type for API calls (Family History = 'Fam')
    
    editingRecordId: string | null = null;
    
    private noFamilyHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasFamilyHistory: observable,
            conditions: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newConditionName: observable,
            duplicateError: observable,
            isLoading: observable,
            loadError: observable,
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
            setHasFamilyHistory: action,
            updateConditionOption: action,
            updateConditionNotes: action,
            updateConditionIsRisk: action,
            updateConditionPlanOfManagement: action,
            setActiveTab: action,
            saveFamilyHistory: action,
            setNewConditionName: action,
            addCustomCondition: action,
            clearForm: action,
            loadRecordForEditing: action,
        });
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const result = await FamilyHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeConditionsFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[FamilyHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeConditionsFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noFamilyHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no family history"
        ) || null;

        const actualConditions = masterData.filter(
            item => item.name.toLowerCase() !== "no family history"
        );

        const sortedData = [...actualConditions].sort((a, b) => a.displayOrder - b.displayOrder);

        this.conditions = sortedData.map(item => {
            const options = item.options.split(',').map(opt => opt.trim());
            const isMultiSelect = item.inputType.toLowerCase() === "multi select";
            
            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                condition: item.name,
                inputType: item.inputType,
                options: options,
                selectedOption: isMultiSelect ? [] : "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder
            };
        });

        logger.debug("[FamilyHistoryStore] Initialized conditions from API:", this.conditions);
    }

    async loadPatientData() {
        if (this.patientId === 0) {
            logger.warn("[FamilyHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        runInAction(() => {
            this.isLoading = true;
        });

        // ✅ CORRECTED: Pass visitId and visitType to GET endpoint
        const result = await FamilyHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                if (patientData.length > 0) {
                    // ✅ Group by medicalHistoryDataId to create records
                    const recordsMap = new Map<number, any[]>();
                    
                    patientData.forEach(item => {
                        if (!recordsMap.has(item.medicalHistoryDataId)) {
                            recordsMap.set(item.medicalHistoryDataId, []);
                        }
                        recordsMap.get(item.medicalHistoryDataId)!.push(item);
                    });
                    
                    // ✅ Convert to SavedFamilyHistory format
                    this.savedRecords = Array.from(recordsMap.entries()).map(([id, items]) => {
                        const firstItem = items[0];
                        
                        return {
                            id: id.toString(),
                            date: new Date(firstItem.updatedAt || firstItem.createdAt || new Date()),
                            hasFamilyHistory: true,
                            conditions: items
                                .filter(item => item.medicalHistoryMasterId !== this.noFamilyHistoryEntry?.medicalHistoryMasterId)
                                .map(item => {
                                    const masterItem = this.conditions.find(
                                        c => c.medicalHistoryMasterId === item.medicalHistoryMasterId
                                    );

                                    const selectedOptions = item.meddSelectedOption.split(",").map(s => s.trim());
                                    const isMultiSelect = masterItem?.inputType.toLowerCase() === "multi select";

                                    return {
                                        medicalHistoryMasterId: item.medicalHistoryMasterId,
                                        medicalHistoryDataId: item.medicalHistoryDataId,
                                        condition: masterItem?.condition || "Unknown",
                                        inputType: masterItem?.inputType || "Single Select",
                                        options: masterItem?.options || [],
                                        selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                        notes: item.meddNotes,
                                        isRisk: item.meddIsRisk ? "Yes" : "No",
                                        planOfManagement: item.meddPlanOfManagement,
                                        displayOrder: masterItem?.displayOrder || 999
                                    };
                                })
                        };
                    });
                    
                    logger.info("[FamilyHistoryStore] Loaded patient data from backend:", this.savedRecords.length, "records");
                } else {
                    // ✅ Backend returned empty array - no data saved yet
                    logger.info("[FamilyHistoryStore] No patient data found in backend");
                    // Don't clear savedRecords - might have fallback records from recent save
                }
            } else {
                // ✅ GET request failed (404 or other error) - keep existing savedRecords
                logger.warn("[FamilyHistoryStore] Failed to load patient data:", result.getError().message);
                logger.info("[FamilyHistoryStore] Keeping existing records:", this.savedRecords.length);
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedFamilyHistory) {
        this.editingRecordId = record.id;
        this.hasFamilyHistory = record.hasFamilyHistory;
        
        this.conditions.forEach(condition => {
            const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
            condition.selectedOption = isMultiSelect ? [] : "";
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
            condition.medicalHistoryDataId = undefined;
        });

        record.conditions.forEach(savedCondition => {
            const conditionIndex = this.conditions.findIndex(
                c => c.medicalHistoryMasterId === savedCondition.medicalHistoryMasterId
            );
            
            if (conditionIndex !== -1) {
                this.conditions[conditionIndex] = { ...savedCondition };
            } else {
                this.conditions.push({ ...savedCondition });
            }
        });

        this.activeTab = "ADD";
        
        logger.debug("[FamilyHistoryStore] Loaded record for editing:", record.id);
    }

    setHasFamilyHistory(value: boolean) {
        this.hasFamilyHistory = value;
    }

    updateConditionOption(index: number, option: string | string[]) {
        const condition = this.conditions[index];
        condition.selectedOption = option;
        
        const isEmpty = Array.isArray(option) 
            ? option.length === 0 
            : (option === "" || option === "No");
        
        if (isEmpty) {
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
        }
    }

    updateConditionNotes(index: number, value: string) {
        this.conditions[index].notes = value;
    }

    updateConditionIsRisk(index: number, risk: "Yes" | "No") {
        this.conditions[index].isRisk = risk;
    }

    updateConditionPlanOfManagement(index: number, value: string) {
        this.conditions[index].planOfManagement = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    async saveFamilyHistory() {
        this.isSaving = true;

        console.log('=== SAVE START ===');
        console.log('editingRecordId:', this.editingRecordId);
        console.log('Is null?', this.editingRecordId === null);
        console.log('Is undefined?', this.editingRecordId === undefined);
        console.log('==================');

        try {
            const activeConditions = this.conditions.filter(c => {
                if (Array.isArray(c.selectedOption)) {
                    return c.selectedOption.length > 0;
                }
                return c.selectedOption !== "" && c.selectedOption !== "No";
            });

            if (activeConditions.length === 0 && this.hasFamilyHistory !== false) {
                logger.warn("[FamilyHistoryStore] No active conditions to save");
                runInAction(() => {
                    this.loadError = "Please select at least one condition or mark 'No Family History'";
                });
                return false;
            }

            const isEditing = this.editingRecordId !== null;
            
            console.log('=== EDITING CHECK ===');
            console.log('editingRecordId:', this.editingRecordId);
            console.log('isEditing:', isEditing);
            console.log('Type of editingRecordId:', typeof this.editingRecordId);
            console.log('====================');
            
            const backendPayload: MedicalHistoryDataPayload[] = activeConditions.map(c => {
                const selectedOptionStr = Array.isArray(c.selectedOption)
                    ? c.selectedOption.join(", ")
                    : c.selectedOption;

                return {
                    medicalHistoryDataId: c.medicalHistoryDataId || 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId, // ✅ ADD THIS
                    visitType: this.visitType, // ✅ ADD THIS
                    medicalHistoryMasterId: c.medicalHistoryMasterId,
                    meddSelectedOption: selectedOptionStr,
                    meddSince: "",
                    meddIsRisk: c.isRisk === "Yes",
                    meddNotes: c.notes || "",
                    meddPlanOfManagement: c.planOfManagement || "",
                    meddComments: ""
                };
            });

            if (this.noFamilyHistoryEntry && this.hasFamilyHistory === false) {
                backendPayload.push({
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId, // ✅ ADD THIS
                    visitType: this.visitType, // ✅ ADD THIS
                    medicalHistoryMasterId: this.noFamilyHistoryEntry.medicalHistoryMasterId,
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                });
            }

            console.log('=== SAVE DEBUG ===');
            console.log('Is Editing:', isEditing);
            console.log('Editing Record ID:', this.editingRecordId);
            console.log('Active Conditions:', activeConditions.length);
            console.log('Payload Details:');
            backendPayload.forEach((item, index) => {
                console.log(`  [${index}] medicalHistoryDataId:`, item.medicalHistoryDataId, 
                            'masterId:', item.medicalHistoryMasterId,
                            'condition:', activeConditions[index]?.condition);
            });

            // ✅ Use different endpoint for create vs update
            let result;
            if (isEditing) {
                console.log('=== UPDATING EXISTING RECORD ===');
                console.log('URL:', `/dev/api/patient/medicalhistorydata/${this.patientId}/${this.visitId}/${this.visitType}`);
                result = await FamilyHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    backendPayload
                );
            } else {
                console.log('=== CREATING NEW RECORD ===');
                result = await FamilyHistoryService.save(backendPayload);
            }

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.editingRecordId = null;
            });

            // ✅ REMOVED: Don't call loadPatientData here since GET endpoint doesn't exist
            // Instead, we'll create the record from the save response (fallback below)
            
            // ✅ FALLBACK: Always create record from save response
            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                console.log('=== CREATING FALLBACK RECORD ===');
                console.log('Response items:', saveResponse.length);
                console.log('Active conditions:', activeConditions.length);
                
                const mappedConditions: FamilyConditionEntry[] = saveResponse.map((responseItem: any, index: number) => {
                    const originalCondition = activeConditions[index];
                    
                    if (!originalCondition) {
                        console.warn(`No active condition found at index ${index}`);
                        return null;
                    }

                    console.log(`Index ${index}: ${originalCondition.condition} -> ID ${responseItem.medicalHistoryDataId}`);

                    return {
                        medicalHistoryMasterId: originalCondition.medicalHistoryMasterId,
                        medicalHistoryDataId: responseItem.medicalHistoryDataId,
                        condition: originalCondition.condition,
                        inputType: originalCondition.inputType,
                        options: originalCondition.options,
                        selectedOption: originalCondition.selectedOption,
                        notes: responseItem.meddNotes || originalCondition.notes || "",
                        isRisk: responseItem.meddIsRisk ? "Yes" : "No",
                        planOfManagement: responseItem.meddPlanOfManagement || originalCondition.planOfManagement || "",
                        displayOrder: originalCondition.displayOrder
                    };
                }).filter((item): item is FamilyConditionEntry => item !== null);
                
                console.log('Mapped conditions:', mappedConditions);
                
                if (mappedConditions.length > 0) {
                    const savedRecord: SavedFamilyHistory = {
                        id: saveResponse[0].medicalHistoryDataId?.toString() || Date.now().toString(),
                        date: new Date(),
                        hasFamilyHistory: true,
                        conditions: mappedConditions
                    };
                    
                    console.log('Created record:', savedRecord);
                    
                    runInAction(() => {
                        // ✅ FIX: Check if we're editing an existing record
                        if (isEditing && this.editingRecordId) {
                            // ✅ UPDATE: Replace the existing record being edited
                            const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                            if (recordIndex !== -1) {
                                this.savedRecords[recordIndex] = savedRecord;
                                console.log('Updated existing record at index:', recordIndex);
                            } else {
                                // Couldn't find the record to edit, add as new
                                this.savedRecords.unshift(savedRecord);
                                console.log('Added as new record (edit target not found)');
                            }
                        } else {
                            // ✅ CREATE: Add new record to the beginning
                            this.savedRecords.unshift(savedRecord);
                            console.log('Added new record. Total records now:', this.savedRecords.length);
                        }
                        
                        // ✅ TEMPORARY: Save to localStorage as backup until GET works
                        try {
                            const storageKey = `family-history-${this.patientId}-${this.visitId}-${this.visitType}`;
                            localStorage.setItem(storageKey, JSON.stringify(this.savedRecords));
                            console.log('[STORAGE] Saved to localStorage:', storageKey);
                        } catch (e) {
                            console.error('[STORAGE] Failed to save to localStorage:', e);
                        }
                    });
                } else {
                    console.error('No conditions were mapped!');
                }
            }
            
            console.log('Final saved records:', this.savedRecords.length);
            
            // ✅ FIXED: Reset form WITHOUT calling loadMasterData() which wipes savedRecords
            runInAction(() => {
                // ✅ Just reset the form fields, DON'T reload master data
                this.conditions.forEach(condition => {
                    const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                    condition.selectedOption = isMultiSelect ? [] : "";
                    condition.notes = "";
                    condition.isRisk = "No";
                    condition.planOfManagement = "";
                    condition.medicalHistoryDataId = undefined;
                });
                
                this.newConditionName = "";
                this.duplicateError = "";
                this.editingRecordId = null;
                this.hasFamilyHistory = null;
                
                // ✅ Switch to LIST tab to show the saved record
                this.setActiveTab("LIST");
            });
            
            return true;

        } catch (error) {
            logger.error("[FamilyHistoryStore] Failed to save:", error);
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
        // ✅ Reset form fields only, preserve savedRecords
        runInAction(() => {
            this.conditions.forEach(condition => {
                const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                condition.selectedOption = isMultiSelect ? [] : "";
                condition.notes = "";
                condition.isRisk = "No";
                condition.planOfManagement = "";
                condition.medicalHistoryDataId = undefined;
            });
            
            this.newConditionName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasFamilyHistory = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    deleteSavedRecord(id: string) {
        this.savedRecords = this.savedRecords.filter(r => r.id !== id);
    }

    setNewConditionName(name: string) {
        this.newConditionName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomCondition() {
        if (this.newConditionName.trim()) {
            const existingCondition = this.conditions.find(
                c => c.condition.toLowerCase() === this.newConditionName.trim().toLowerCase()
            );

            if (existingCondition) {
                this.duplicateError = `"${existingCondition.condition}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newCondition: FamilyConditionEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                condition: this.newConditionName.trim(),
                inputType: "Single Select",
                options: ["Select", "Mother", "Father", "Sister", "Brother", "No"],
                selectedOption: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999
            };
            this.conditions.push(newCondition);
            this.newConditionName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const conditionsDescription = this.conditions
            .map(item => {
                const isMulti = item.inputType.toLowerCase() === "multi select";
                const optionsStr = item.options.join(', ');
                return `- ${item.condition}: Options are [${optionsStr}]${isMulti ? " (can select multiple)" : ""}`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their family medical history. Extract the relevant conditions from their speech.

Available family conditions:
${conditionsDescription}

For each condition mentioned, extract:
- condition: The condition name (must match one from the list above)
- selectedOption: For single select use one option (e.g., "Father"), for multi select use array of options (e.g., ["Father", "Uncle"])
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<condition_name>": {
            "selectedOption": "<single option>" or ["<option1>", "<option2>"],
            "notes": "<any notes>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<treatment plan>"
        }
    }
}

Only include conditions that are mentioned. Use empty strings for missing optional fields.`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[FamilyHistoryStore] Received transcription data:", data);
        
        const conditions = data.conditions as JsonObject | undefined;
        if (!conditions || typeof conditions !== 'object') {
            logger.warn("[FamilyHistoryStore] No conditions found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasFamilyHistory = true;

            for (const [conditionName, conditionData] of Object.entries(conditions)) {
                if (!conditionData || typeof conditionData !== 'object') continue;

                const conditionIndex = this.conditions.findIndex(
                    c => c.condition.toLowerCase() === conditionName.toLowerCase()
                );
                
                if (conditionIndex === -1) {
                    logger.warn(`[FamilyHistoryStore] Unknown condition: ${conditionName}`);
                    continue;
                }

                const cond = conditionData as JsonObject;
                const condition = this.conditions[conditionIndex];

                if (cond.selectedOption) {
                    if (Array.isArray(cond.selectedOption)) {
                        condition.selectedOption = cond.selectedOption;
                    } else if (typeof cond.selectedOption === 'string') {
                        condition.selectedOption = cond.selectedOption;
                    }
                }

                const hasSelection = Array.isArray(condition.selectedOption)
                    ? condition.selectedOption.length > 0
                    : condition.selectedOption !== "" && condition.selectedOption !== "No";

                if (hasSelection) {
                    if (cond.notes && typeof cond.notes === 'string') {
                        condition.notes = cond.notes;
                    }
                    if (cond.isRisk === 'Yes' || cond.isRisk === 'No') {
                        condition.isRisk = cond.isRisk;
                    }
                    if (cond.planOfManagement && typeof cond.planOfManagement === 'string') {
                        condition.planOfManagement = cond.planOfManagement;
                    }
                }
            }
        });
    }

    async mount(
        patientId: number, 
        facilityId: number = 1, 
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'Fam'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        // ✅ Only load master data on mount (form structure)
        // Patient data will be loaded by RecordsList component when LIST tab is viewed
        await this.loadMasterData();
    }

    unmount() {
        // Nothing to do on unmount
    }
}