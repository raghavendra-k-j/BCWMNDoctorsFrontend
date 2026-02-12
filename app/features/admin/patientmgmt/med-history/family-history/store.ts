import { makeObservable, observable, action, runInAction, computed } from "mobx";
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
    filledAt?: number; // ✅ ADDED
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
    
    searchQuery: string = "";
    searchResults: MedicalHistoryMasterItem[] = [];
    isSearching: boolean = false;
    allMasterData: MedicalHistoryMasterItem[] = [];
    
    patientId: string | number = "";
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'ANC';
    
    editingRecordId: string | null = null;
    
    isFirstVisit: boolean = true;
    hasExistingData: boolean = false;
    hasCheckedForData: boolean = false;
    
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
            searchQuery: observable,
            searchResults: observable,
            isSearching: observable,
            allMasterData: observable,
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
            isFirstVisit: observable,
            hasExistingData: observable,
            hasCheckedForData: observable,
            activeConditionCount: computed,
            sortedConditions: computed, // ✅ ADDED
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
            checkForExistingData: action,
            reset: action,
            setSearchQuery: action,
            searchConditions: action,
            addConditionFromSearch: action,
        });
    }

    reset() {
        this.hasFamilyHistory = null;
        this.conditions = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newConditionName = "";
        this.duplicateError = "";
        this.isLoading = false;
        this.loadError = null;
        this.searchQuery = "";
        this.searchResults = [];
        this.isSearching = false;
        this.allMasterData = [];
        this.editingRecordId = null;
        this.isFirstVisit = true;
        this.hasExistingData = false;
        this.hasCheckedForData = false;
        this.noFamilyHistoryEntry = null;
        
        logger.info("[FamilyHistoryStore] Store reset for new patient");
    }

    // ✅ ADDED: Move to top ONLY after save, not during editing
    get sortedConditions(): FamilyConditionEntry[] {
        const isViewingSavedData = !this.isFirstVisit && this.hasExistingData;
        
        if (isViewingSavedData) {
            const filled = this.conditions.filter(c => !this.isConditionEmpty(c));
            const empty = this.conditions.filter(c => this.isConditionEmpty(c));
            
            filled.sort((a, b) => {
                if (a.filledAt && b.filledAt) {
                    return a.filledAt - b.filledAt;
                }
                if (a.filledAt) return -1;
                if (b.filledAt) return 1;
                return a.displayOrder - b.displayOrder;
            });
            
            empty.sort((a, b) => a.displayOrder - b.displayOrder);
            
            return [...filled, ...empty];
        }
        
        // ✅ During initial data entry, maintain displayOrder - NO JUMPING!
        return [...this.conditions].sort((a, b) => a.displayOrder - b.displayOrder);
    }

    // ✅ ADDED: Helper to check if condition is empty
    private isConditionEmpty(condition: FamilyConditionEntry): boolean {
        if (Array.isArray(condition.selectedOption)) {
            return condition.selectedOption.length === 0;
        }
        return condition.selectedOption === "" || condition.selectedOption === "No";
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const defaultResult = await FamilyHistoryService.getMasterData(false);
        const allResult = await FamilyHistoryService.getMasterData(true);

        runInAction(() => {
            if (defaultResult.isData()) {
                const masterData = defaultResult.getData();
                this.initializeConditionsFromAPI(masterData);
                logger.info("[FamilyHistoryStore] Loaded default conditions:", masterData.length);
            } else {
                this.loadError = defaultResult.getError().message;
                logger.error("[FamilyHistoryStore] Failed to load master data:", this.loadError);
            }
            
            if (allResult.isData()) {
                this.allMasterData = allResult.getData();
                logger.info("[FamilyHistoryStore] Loaded all master data for search:", this.allMasterData.length);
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
            const options = item.options 
                ? item.options.split(',').map(opt => opt.trim())
                : [];
            
            const isMultiSelect = item.inputType.toLowerCase() === "multi select";
            const isFreeText = item.inputType.toLowerCase() === "free text";
            
            return {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                condition: item.name,
                inputType: item.inputType,
                options: options,
                selectedOption: isFreeText ? "" : (isMultiSelect ? [] : ""),
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: item.displayOrder,
                filledAt: undefined // ✅ ADDED
            };
        });

        logger.debug("[FamilyHistoryStore] Initialized conditions from API:", this.conditions.length);
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
        
        if (query.trim().length >= 2) {
            this.searchConditions(query);
        } else {
            this.searchResults = [];
        }
    }

    searchConditions(query: string) {
        if (!query.trim()) {
            this.searchResults = [];
            return;
        }

        runInAction(() => {
            this.isSearching = true;
        });

        const filtered = this.allMasterData.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) &&
            item.name.toLowerCase() !== "no family history" &&
            !this.conditions.some(c => c.medicalHistoryMasterId === item.medicalHistoryMasterId)
        );

        runInAction(() => {
            this.searchResults = filtered;
            this.isSearching = false;
            logger.debug("[FamilyHistoryStore] Search results for", query, ":", filtered.length);
        });
    }

    addConditionFromSearch(masterItem: MedicalHistoryMasterItem) {
        const exists = this.conditions.some(
            c => c.medicalHistoryMasterId === masterItem.medicalHistoryMasterId
        );

        if (exists) {
            logger.warn("[FamilyHistoryStore] Condition already exists:", masterItem.name);
            this.duplicateError = `"${masterItem.name}" is already in the list`;
            setTimeout(() => {
                this.duplicateError = "";
            }, 3000);
            return false;
        }

        const options = masterItem.options ? masterItem.options.split(',').map(opt => opt.trim()) : [];
        const isMultiSelect = masterItem.inputType?.toLowerCase() === "multi select";
        const isFreeText = masterItem.inputType?.toLowerCase() === "free text";

        const newCondition: FamilyConditionEntry = {
            medicalHistoryMasterId: masterItem.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            condition: masterItem.name,
            inputType: masterItem.inputType,
            options: options,
            selectedOption: isFreeText ? "" : (isMultiSelect ? [] : ""),
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: masterItem.displayOrder,
            filledAt: undefined // ✅ ADDED
        };

        this.conditions.push(newCondition);
        this.conditions.sort((a, b) => a.displayOrder - b.displayOrder);
        
        this.searchQuery = "";
        this.searchResults = [];
        
        logger.info("[FamilyHistoryStore] Added condition from search:", masterItem.name);
        return true;
    }

    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[FamilyHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[FamilyHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await FamilyHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "FAMILYHISTORY"
        );

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[FamilyHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[FamilyHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[FamilyHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[FamilyHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await FamilyHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "FAMILYHISTORY"
        );

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasFamilyHistory = true;
                    
                    const allConditions: FamilyConditionEntry[] = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noFamilyHistoryEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.conditions.find(
                                c => c.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const selectedOptions = item.meddSelectedOption.split(",").map((s: string) => s.trim());
                            const isMultiSelect = masterItem?.inputType.toLowerCase() === "multi select";

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                condition: masterItem?.condition || "Unknown",
                                inputType: masterItem?.inputType || "Single Select",
                                options: masterItem?.options || [],
                                selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999,
                                filledAt: undefined // ✅ ADDED
                            };
                        });
                    
                    if (allConditions.length > 0) {
                        const firstItem = patientData[0];
                        
                        const record: SavedFamilyHistory = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasFamilyHistory: true,
                            conditions: allConditions
                        };
                        
                        this.savedRecords = [record];
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[FamilyHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalConditions: allConditions.length
                    });
                } else {
                    logger.info("[FamilyHistoryStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[FamilyHistoryStore] Failed to load patient data for patient", this.patientId);
            }
            this.isLoading = false;
        });
    }

    // ✅ UPDATED: Add filledAt timestamps when loading
    private loadRecordForEditingInternal(record: SavedFamilyHistory) {
        this.editingRecordId = record.id;
        this.hasFamilyHistory = record.hasFamilyHistory;
        
        this.conditions.forEach(condition => {
            const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
            const isFreeText = condition.inputType.toLowerCase() === "free text";
            
            if (isFreeText) {
                condition.selectedOption = "";
            } else if (isMultiSelect) {
                condition.selectedOption = [];
            } else {
                condition.selectedOption = "";
            }
            
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
            condition.medicalHistoryDataId = undefined;
            condition.filledAt = undefined; // ✅ ADDED
        });

        // ✅ UPDATED: Add timestamps when loading saved data
        let fillTimestamp = Date.now();
        record.conditions.forEach(savedCondition => {
            const conditionIndex = this.conditions.findIndex(
                c => c.medicalHistoryMasterId === savedCondition.medicalHistoryMasterId
            );
            
            if (conditionIndex !== -1) {
                this.conditions[conditionIndex] = { 
                    ...savedCondition,
                    filledAt: fillTimestamp++ // ✅ ADDED
                };
            } else {
                this.conditions.push({ 
                    ...savedCondition,
                    filledAt: fillTimestamp++ // ✅ ADDED
                });
            }
        });
        
        logger.info("[FamilyHistoryStore] Loaded record with fill timestamps");
    }

    loadRecordForEditing(record: SavedFamilyHistory) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
    }

    setHasFamilyHistory(value: boolean) {
        this.hasFamilyHistory = value;
        
        if (value === false) {
            this.conditions.forEach(condition => {
                const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                const isFreeText = condition.inputType.toLowerCase() === "free text";
                
                if (isFreeText) {
                    condition.selectedOption = "";
                } else if (isMultiSelect) {
                    condition.selectedOption = [];
                } else {
                    condition.selectedOption = "";
                }
                
                condition.notes = "";
                condition.isRisk = "No";
                condition.planOfManagement = "";
                condition.medicalHistoryDataId = undefined;
                condition.filledAt = undefined; // ✅ ADDED
            });
            
            this.newConditionName = "";
            this.duplicateError = "";
        }
    }

    // ✅ UPDATED: Track filledAt timestamps
    updateConditionOption(index: number, option: string | string[]) {
        const condition = this.conditions[index];
        
        const wasEmpty = this.isConditionEmpty(condition);
        condition.selectedOption = option;
        const isNowEmpty = this.isConditionEmpty(condition);
        
        // ✅ ADDED: Track when filled
        if (wasEmpty && !isNowEmpty && !condition.filledAt) {
            condition.filledAt = Date.now();
            logger.debug("[FamilyHistoryStore] Marked condition as filled:", condition.condition);
        }
        
        // ✅ ADDED: Clear when emptied
        if (!wasEmpty && isNowEmpty) {
            condition.filledAt = undefined;
            condition.notes = "";
            condition.isRisk = "No";
            condition.planOfManagement = "";
        }
        
        // Original clearing logic
        const isFreeText = condition.inputType.toLowerCase() === "free text";
        const isEmpty = isFreeText 
            ? (typeof option === "string" && option.trim() === "")
            : (Array.isArray(option) 
                ? option.length === 0 
                : (option === "" || option === "No" || option === "Select"));
        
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

            const existingConditions = activeConditions.filter(c => c.medicalHistoryDataId && c.medicalHistoryDataId > 0);
            const newConditions = activeConditions.filter(c => !c.medicalHistoryDataId || c.medicalHistoryDataId === 0);
            
            logger.info("[FamilyHistoryStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveConditions: activeConditions.length,
                existingConditions: existingConditions.length,
                newConditions: newConditions.length
            });
            
            const createPayloadFromConditions = (conditions: FamilyConditionEntry[]): MedicalHistoryDataPayload[] => {
                return conditions.map(c => {
                    const selectedOptionStr = Array.isArray(c.selectedOption)
                        ? c.selectedOption.join(", ")
                        : c.selectedOption;

                    return {
                        medicalHistoryDataId: c.medicalHistoryDataId || 0,
                        facilityId: this.facilityId,
                        branchId: this.branchId,
                        patientId: this.patientId,
                        visitId: this.visitId,
                        visitType: this.visitType,
                        pregnancyNumber: 0,
                        medicalHistoryMasterId: c.medicalHistoryMasterId,
                        category: "FAMILYHISTORY",
                        name: c.condition,
                        meddSelectedOption: selectedOptionStr,
                        meddSince: "",
                        meddIsRisk: c.isRisk === "Yes",
                        meddNotes: c.notes || "",
                        meddPlanOfManagement: c.planOfManagement || "",
                        meddComments: ""
                    };
                });
            };

            let allResponses: any[] = [];

            if (existingConditions.length > 0) {
                logger.info("[FamilyHistoryStore] Updating existing conditions");
                const updatePayload = createPayloadFromConditions(existingConditions);
                const updateResult = await FamilyHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    "FAMILYHISTORY",
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update existing conditions: ${updateResult.getError().message}`);
                }

                const updateResponse = updateResult.getData();
                
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse && typeof updateResponse === 'object') {
                    allResponses.push(updateResponse);
                }
            }

            if (newConditions.length > 0) {
                logger.info("[FamilyHistoryStore] Creating new conditions");
                const createPayload = createPayloadFromConditions(newConditions);
                const createResult = await FamilyHistoryService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create new conditions: ${createResult.getError().message}`);
                }

                const createResponse = createResult.getData();
                
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse && typeof createResponse === 'object') {
                    allResponses.push(createResponse);
                }
            }

            if (this.noFamilyHistoryEntry && this.hasFamilyHistory === false) {
                const noHistoryPayload: MedicalHistoryDataPayload[] = [{
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: this.noFamilyHistoryEntry.medicalHistoryMasterId,
                    category: "FAMILYHISTORY",
                    name: "No Family History",
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                }];

                const noHistoryResult = await FamilyHistoryService.save(noHistoryPayload);
                if (noHistoryResult.isError()) {
                    throw new Error(`Failed to save "No Family History": ${noHistoryResult.getError().message}`);
                }
                
                const noHistoryResponse = noHistoryResult.getData();
                if (Array.isArray(noHistoryResponse)) {
                    allResponses.push(...noHistoryResponse);
                } else if (noHistoryResponse && typeof noHistoryResponse === 'object') {
                    allResponses.push(noHistoryResponse);
                }
            }

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            if (allResponses.length > 0) {
                const mappedConditions: FamilyConditionEntry[] = allResponses
                    .map((responseItem: any) => {
                        const originalCondition = activeConditions.find(
                            c => c.medicalHistoryMasterId === responseItem.medicalHistoryMasterId
                        );
                        
                        if (!originalCondition) {
                            return null;
                        }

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
                            displayOrder: originalCondition.displayOrder,
                            filledAt: originalCondition.filledAt // ✅ ADDED
                        };
                    })
                    .filter((item): item is FamilyConditionEntry => item !== null);
                
                if (mappedConditions.length > 0) {
                    const recordDate = allResponses[0].createdAt 
                        ? new Date(allResponses[0].createdAt)
                        : new Date();
                    
                    const savedRecord: SavedFamilyHistory = {
                        id: `record_${this.patientId}`,
                        date: recordDate,
                        hasFamilyHistory: true,
                        conditions: mappedConditions
                    };
                    
                    runInAction(() => {
                        this.savedRecords = [savedRecord];
                        this.editingRecordId = null;
                    });
                }
            }
            
            // ✅ UPDATED: Clear filledAt when resetting
            runInAction(() => {
                this.conditions.forEach(condition => {
                    const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                    const isFreeText = condition.inputType.toLowerCase() === "free text";
                    
                    if (isFreeText) {
                        condition.selectedOption = "";
                    } else if (isMultiSelect) {
                        condition.selectedOption = [];
                    } else {
                        condition.selectedOption = "";
                    }
                    
                    condition.notes = "";
                    condition.isRisk = "No";
                    condition.planOfManagement = "";
                    condition.medicalHistoryDataId = undefined;
                    condition.filledAt = undefined; // ✅ ADDED
                });
                
                this.newConditionName = "";
                this.duplicateError = "";
                this.hasFamilyHistory = null;
            });
            
            logger.info("[FamilyHistoryStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[FamilyHistoryStore] Failed to save for patient:", this.patientId, error);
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

    // ✅ UPDATED: Clear filledAt
    async resetForm() {
        runInAction(() => {
            this.conditions.forEach(condition => {
                const isMultiSelect = condition.inputType.toLowerCase() === "multi select";
                const isFreeText = condition.inputType.toLowerCase() === "free text";
                
                if (isFreeText) {
                    condition.selectedOption = "";
                } else if (isMultiSelect) {
                    condition.selectedOption = [];
                } else {
                    condition.selectedOption = "";
                }
                
                condition.notes = "";
                condition.isRisk = "No";
                condition.planOfManagement = "";
                condition.medicalHistoryDataId = undefined;
                condition.filledAt = undefined; // ✅ ADDED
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
                displayOrder: 999,
                filledAt: undefined // ✅ ADDED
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
                const isFreeText = item.inputType.toLowerCase() === "free text";
                
                if (isFreeText) {
                    return `- ${item.condition}: Free text input (describe details)`;
                }
                
                const optionsStr = item.options.join(', ');
                return `- ${item.condition}: Options are [${optionsStr}]${isMulti ? " (can select multiple)" : ""}`;
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their family medical history. Extract the relevant conditions from their speech.

Available family conditions:
${conditionsDescription}

For each condition mentioned, extract:
- condition: The condition name (must match one from the list above)
- selectedOption: For single select use one option (e.g., "Father"), for multi select use array of options (e.g., ["Father", "Uncle"]), for free text use the description
- notes: Any additional notes mentioned
- isRisk: "Yes" or "No" if mentioned as a risk factor
- planOfManagement: Any treatment or management plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "conditions": {
        "<condition_name>": {
            "selectedOption": "<single option>" or ["<option1>", "<option2>"] or "<free text>",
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

                console.log('[FamilyHistory] Looking for condition:', conditionName);
                console.log('[FamilyHistory] Available conditions:', this.conditions.map(c => c.condition));

                const conditionIndex = this.conditions.findIndex(
                    c => c.condition.toLowerCase() === conditionName.toLowerCase()
                );

                if (conditionIndex === -1) {
                    logger.warn(`[FamilyHistoryStore] Unknown condition: ${conditionName}`);
                    continue;
                }

                const cond = conditionData as JsonObject;
                const condition = this.conditions[conditionIndex];

                console.log('[FamilyHistory] Found condition:', condition.condition);
                console.log('[FamilyHistory] Available options:', condition.options);
                console.log('[FamilyHistory] Setting selectedOption to:', cond.selectedOption);

                if (cond.selectedOption) {
                    if (Array.isArray(cond.selectedOption)) {
                        condition.selectedOption = cond.selectedOption;
                    } else if (typeof cond.selectedOption === 'string') {
                        condition.selectedOption = cond.selectedOption;
                    }

                    console.log('[FamilyHistory] Set selectedOption to:', condition.selectedOption);

                    // ✅ ADDED: Track filledAt from transcription
                    if (!this.isConditionEmpty(condition) && !condition.filledAt) {
                        condition.filledAt = Date.now();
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

                console.log('[FamilyHistory] Final condition state:', {
                    condition: condition.condition,
                    selectedOption: condition.selectedOption,
                    notes: condition.notes,
                    isRisk: condition.isRisk,
                    planOfManagement: condition.planOfManagement
                });
            }
        });
    }

    async mount(
        patientId: string | number,
        facilityId: number = 1, 
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'ANC'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[FamilyHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[FamilyHistoryStore] Unmounting");
    }

    get activeConditionCount(): number {
        return this.conditions.filter(c => {
            if (Array.isArray(c.selectedOption)) {
                return c.selectedOption.length > 0;
            }
            return c.selectedOption !== "" && c.selectedOption !== "No";
        }).length;
    }
}