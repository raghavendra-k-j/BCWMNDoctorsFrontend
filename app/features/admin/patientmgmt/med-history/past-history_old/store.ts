import { makeObservable, observable, action, runInAction, computed } from "mobx";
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
    filledAt?: number; // Timestamp when item was filled/saved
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
            activeDiseaseCount: computed,
            sortedDiseases: computed,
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
            checkForExistingData: action,
            reset: action,
            setSearchQuery: action,
            searchDiseases: action,
            addDiseaseFromSearch: action,
        });
    }

    reset() {
        this.hasPastHistory = null;
        this.diseases = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newDiseaseName = "";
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
        this.noPastHistoryEntry = null;
        
        logger.info("[PastHistoryStore] Store reset for new patient");
    }

    // ✅ UPDATED: Move to top ONLY after save, not during editing
    get sortedDiseases(): DiseaseEntry[] {
        // Check if we're viewing saved data (after a successful save)
        const isViewingSavedData = !this.isFirstVisit && this.hasExistingData;
        
        if (isViewingSavedData) {
            // ✅ When viewing saved data, show filled items first
            const filled = this.diseases.filter(d => !this.isDiseaseEmpty(d));
            const empty = this.diseases.filter(d => this.isDiseaseEmpty(d));
            
            // Sort filled items by filledAt (order they were saved)
            filled.sort((a, b) => {
                if (a.filledAt && b.filledAt) {
                    return a.filledAt - b.filledAt;
                }
                if (a.filledAt) return -1;
                if (b.filledAt) return 1;
                return a.displayOrder - b.displayOrder;
            });
            
            // Sort empty items by displayOrder
            empty.sort((a, b) => a.displayOrder - b.displayOrder);
            
            return [...filled, ...empty];
        }
        
        // ✅ During initial data entry, maintain original displayOrder
        // Items will NOT jump to top until AFTER save
        return [...this.diseases].sort((a, b) => a.displayOrder - b.displayOrder);
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const defaultResult = await PastHistoryService.getMasterData(false);
        const allResult = await PastHistoryService.getMasterData(true);

        runInAction(() => {
            if (defaultResult.isData()) {
                const masterData = defaultResult.getData();
                this.initializeDiseasesFromAPI(masterData);
                logger.info("[PastHistoryStore] Loaded default diseases:", masterData.length);
            } else {
                this.loadError = defaultResult.getError().message;
                logger.error("[PastHistoryStore] Failed to load master data:", this.loadError);
            }
            
            if (allResult.isData()) {
                this.allMasterData = allResult.getData();
                logger.info("[PastHistoryStore] Loaded all master data for search:", this.allMasterData.length);
            }
            
            this.isLoading = false;
        });
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
        
        if (query.trim().length >= 2) {
            this.searchDiseases(query);
        } else {
            this.searchResults = [];
        }
    }

    searchDiseases(query: string) {
        if (!query.trim()) {
            this.searchResults = [];
            return;
        }

        runInAction(() => {
            this.isSearching = true;
        });

        const filtered = this.allMasterData.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) &&
            item.name.toLowerCase() !== "no past history" &&
            !this.diseases.some(d => d.medicalHistoryMasterId === item.medicalHistoryMasterId)
        );

        runInAction(() => {
            this.searchResults = filtered;
            this.isSearching = false;
            logger.debug("[PastHistoryStore] Search results for", query, ":", filtered.length);
        });
    }

    addDiseaseFromSearch(masterItem: MedicalHistoryMasterItem) {
        const exists = this.diseases.some(
            d => d.medicalHistoryMasterId === masterItem.medicalHistoryMasterId
        );

        if (exists) {
            logger.warn("[PastHistoryStore] Disease already exists:", masterItem.name);
            this.duplicateError = `"${masterItem.name}" is already in the list`;
            setTimeout(() => {
                this.duplicateError = "";
            }, 3000);
            return false;
        }

        const options = masterItem.options ? masterItem.options.split(',').map(opt => opt.trim()) : [];
        const isMultiSelect = masterItem.inputType?.toLowerCase() === "multi select";
        const isSingleSelect = masterItem.inputType?.toLowerCase() === "single select";

        const defaultOption = this.getDefaultOption(options);

        const newDisease: DiseaseEntry = {
            medicalHistoryMasterId: masterItem.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            disease: masterItem.name,
            type: isMultiSelect ? "multi" : isSingleSelect ? "single" : "text",
            inputType: masterItem.inputType || "Single Select",
            options: options,
            selectedOption: isMultiSelect ? [] : defaultOption,
            since: "",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: masterItem.displayOrder,
            filledAt: undefined
        };

        this.diseases.push(newDisease);
        
        this.searchQuery = "";
        this.searchResults = [];
        
        logger.info("[PastHistoryStore] Added disease from search:", masterItem.name);
        return true;
    }

    private getDefaultOption(options: string[]): string {
        if (options.length === 0) return "";

        const negativeIndicators = [
            "no", "nil", "select", "none", "neg", "negative", 
            "absent", "not applicable", "n/a", "never"
        ];

        for (const indicator of negativeIndicators) {
            const match = options.find(opt => opt.toLowerCase() === indicator);
            if (match) {
                return match;
            }
        }

        const positiveWords = ["yes", "pos", "positive", "present"];
        const negativeWords = ["no", "neg", "negative", "absent"];
        
        const hasPositive = options.some(opt => 
            positiveWords.some(word => opt.toLowerCase().includes(word))
        );
        const hasNegative = options.some(opt => 
            negativeWords.some(word => opt.toLowerCase().includes(word))
        );

        if (hasPositive && hasNegative) {
            const negativeOption = options.find(opt => 
                negativeWords.some(word => opt.toLowerCase().includes(word))
            );
            if (negativeOption) {
                return negativeOption;
            }
        }

        return options[0];
    }

    private isEmptyOption(option: string | string[], options: string[]): boolean {
        if (Array.isArray(option)) {
            return option.length === 0;
        }

        const value = (option as string).toLowerCase().trim();
        
        if (value === "") return true;

        const negativeIndicators = [
            "no", "nil", "select", "none", "neg", "negative", 
            "absent", "not applicable", "n/a", "never"
        ];

        if (negativeIndicators.includes(value)) return true;

        const negativeWords = ["neg", "no ", "absent", "never"];
        if (negativeWords.some(word => value.includes(word))) return true;

        const defaultOpt = this.getDefaultOption(options);
        if (value === defaultOpt.toLowerCase()) return true;

        return false;
    }

    private isDiseaseEmpty(disease: DiseaseEntry): boolean {
        return this.isEmptyOption(disease.selectedOption, disease.options);
    }

    private initializeDiseasesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noPastHistoryEntry = masterData.find(
            item => item?.name?.toLowerCase() === "no past history"
        ) || null;

        const actualDiseases = masterData.filter(
            item => item?.name && item.name.toLowerCase() !== "no past history"
        );

        const sortedData = [...actualDiseases].sort((a, b) => a.displayOrder - b.displayOrder);

        const diseaseMap = new Map<number, DiseaseEntry>();

        sortedData.forEach(item => {
            if (diseaseMap.has(item.medicalHistoryMasterId) || !item.name) {
                return;
            }

            const options = item.options ? item.options.split(',').map(opt => opt.trim()) : [];
            const isMultiSelect = item.inputType?.toLowerCase() === "multi select";
            const isSingleSelect = item.inputType?.toLowerCase() === "single select";

            const defaultOption = this.getDefaultOption(options);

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
                displayOrder: item.displayOrder,
                filledAt: undefined
            });
        });

        this.diseases = Array.from(diseaseMap.values());

        logger.debug("[PastHistoryStore] Initialized diseases from API:", this.diseases.length, "unique diseases");
    }

    private formatSinceFromAPI(since: string): string {
        if (!since) return "";
        
        if (since.includes('-') || since.includes('T')) {
            try {
                const date = new Date(since);
                return date.getFullYear().toString();
            } catch {
                return since;
            }
        }
        
        return since;
    }

    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[PastHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[PastHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await PastHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "Past Medical History"
        );

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[PastHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'} - ${this.isFirstVisit ? 'First visit' : 'Subsequent visit'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[PastHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[PastHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[PastHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await PastHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "Past Medical History"
        );

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasPastHistory = true;
                    
                    const allDiseases: DiseaseEntry[] = patientData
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
                                since: this.formatSinceFromAPI(item.meddSince || ""),
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999,
                                filledAt: undefined
                            };
                        });
                    
                    if (allDiseases.length > 0) {
                        const firstItem = patientData[0];
                        
                        const record: SavedPastHistory = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasPastHistory: true,
                            diseases: allDiseases
                        };
                        
                        this.savedRecords = [record];
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[PastHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalDiseases: allDiseases.length,
                        diseases: allDiseases.map(d => d.disease)
                    });
                } else {
                    logger.info("[PastHistoryStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[PastHistoryStore] Failed to load patient data for patient", this.patientId, ":", result.getError().message);
            }
            this.isLoading = false;
        });
    }

    private loadRecordForEditingInternal(record: SavedPastHistory) {
        this.editingRecordId = record.id;
        this.hasPastHistory = record.hasPastHistory;
        
        this.diseases.forEach(disease => {
            const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
            const defaultOption = this.getDefaultOption(disease.options);
            disease.selectedOption = isMultiSelect ? [] : defaultOption;
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
            disease.medicalHistoryDataId = undefined;
            disease.filledAt = undefined;
        });

        let fillTimestamp = Date.now();
        record.diseases.forEach(savedDisease => {
            const diseaseIndex = this.diseases.findIndex(
                d => d.medicalHistoryMasterId === savedDisease.medicalHistoryMasterId
            );
            
            if (diseaseIndex !== -1) {
                this.diseases[diseaseIndex] = { 
                    ...savedDisease,
                    filledAt: fillTimestamp++
                };
            } else {
                this.diseases.push({ 
                    ...savedDisease,
                    filledAt: fillTimestamp++
                });
            }
        });
        
        logger.info("[PastHistoryStore] Loaded record with fill timestamps - diseases with data:", 
            this.diseases.filter(d => !this.isDiseaseEmpty(d)).length
        );
    }

    loadRecordForEditing(record: SavedPastHistory) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
    }

    setHasPastHistory(value: boolean) {
        this.hasPastHistory = value;
        
        if (value === false) {
            this.diseases.forEach(disease => {
                const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
                const defaultOption = this.getDefaultOption(disease.options);
                disease.selectedOption = isMultiSelect ? [] : defaultOption;
                disease.since = "";
                disease.notes = "";
                disease.isRisk = "No";
                disease.planOfManagement = "";
                disease.medicalHistoryDataId = undefined;
                disease.filledAt = undefined;
            });
            
            this.newDiseaseName = "";
            this.duplicateError = "";
        }
    }

    updateDiseaseOption(index: number, option: string | string[]) {
        const disease = this.diseases[index];
        if (!disease) return;
        
        const wasEmpty = this.isDiseaseEmpty(disease);
        disease.selectedOption = option;
        const isNowEmpty = this.isDiseaseEmpty(disease);
        
        if (wasEmpty && !isNowEmpty && !disease.filledAt) {
            disease.filledAt = Date.now();
            logger.debug("[PastHistoryStore] Marked disease as filled:", disease.disease);
        }
        
        if (!wasEmpty && isNowEmpty) {
            disease.filledAt = undefined;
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
        
        if (tab === "LIST" && this.savedRecords.length === 0) {
            this.loadPatientData();
        }
    }

    async savePastHistory() {
        this.isSaving = true;

        try {
            const activeDiseases = this.diseases.filter(d => !this.isDiseaseEmpty(d));

            if (activeDiseases.length === 0 && this.hasPastHistory !== false) {
                logger.warn("[PastHistoryStore] No active diseases to save");
                runInAction(() => {
                    this.loadError = "Please select at least one condition or mark 'No Past History'";
                });
                return false;
            }

            const existingDiseases = activeDiseases.filter(d => d.medicalHistoryDataId && d.medicalHistoryDataId > 0);
            const newDiseases = activeDiseases.filter(d => !d.medicalHistoryDataId || d.medicalHistoryDataId === 0);
            
            logger.info("[PastHistoryStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveDiseases: activeDiseases.length,
                existingDiseases: existingDiseases.length,
                newDiseases: newDiseases.length
            });
            
            const createPayloadFromDiseases = (diseases: DiseaseEntry[]): MedicalHistoryDataPayload[] => {
                return diseases.map(d => {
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
                        pregnancyNumber: 0,
                        medicalHistoryMasterId: d.medicalHistoryMasterId,
                        category: "Past Medical History",
                        name: d.disease,
                        meddSelectedOption: selectedOptionStr,
                        meddSince: d.since || "",
                        meddIsRisk: d.isRisk === "Yes",
                        meddNotes: d.notes || "",
                        meddPlanOfManagement: d.planOfManagement || "",
                        meddComments: ""
                    };
                });
            };

            let allResponses: any[] = [];

            if (existingDiseases.length > 0) {
                logger.info("[PastHistoryStore] Updating existing diseases");
                const updatePayload = createPayloadFromDiseases(existingDiseases);
                const updateResult = await PastHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    "Past Medical History", 
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update existing diseases: ${updateResult.getError().message}`);
                }

                const updateResponse = updateResult.getData();
                
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse && typeof updateResponse === 'object') {
                    allResponses.push(updateResponse);
                }
            }

            if (newDiseases.length > 0) {
                logger.info("[PastHistoryStore] Creating new diseases");
                const createPayload = createPayloadFromDiseases(newDiseases);
                const createResult = await PastHistoryService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create new diseases: ${createResult.getError().message}`);
                }

                const createResponse = createResult.getData();
                
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse && typeof createResponse === 'object') {
                    allResponses.push(createResponse);
                }
            }

            if (this.noPastHistoryEntry && this.hasPastHistory === false) {
                const noHistoryPayload: MedicalHistoryDataPayload[] = [{
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: this.noPastHistoryEntry.medicalHistoryMasterId,
                     category: "Past Medical History",
                    name: "No Past History",
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                }];

                const noHistoryResult = await PastHistoryService.save(noHistoryPayload);
                if (noHistoryResult.isError()) {
                    throw new Error(`Failed to save "No Past History": ${noHistoryResult.getError().message}`);
                }
                
                const noHistoryResponse = noHistoryResult.getData();
                if (Array.isArray(noHistoryResponse)) {
                    allResponses.push(...noHistoryResponse);
                } else if (noHistoryResponse && typeof noHistoryResponse === 'object') {
                    allResponses.push(noHistoryResponse);
                }
            }

            logger.info("[PastHistoryStore] Total responses collected:", allResponses.length);

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            if (allResponses.length > 0) {
                const mappedDiseases: DiseaseEntry[] = allResponses
                    .map((responseItem: any) => {
                        const originalDisease = activeDiseases.find(
                            d => d.medicalHistoryMasterId === responseItem.medicalHistoryMasterId
                        );
                        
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
                            since: this.formatSinceFromAPI(responseItem.meddSince || originalDisease.since || ""),
                            notes: responseItem.meddNotes || originalDisease.notes || "",
                            isRisk: responseItem.meddIsRisk ? "Yes" : "No",
                            planOfManagement: responseItem.meddPlanOfManagement || originalDisease.planOfManagement || "",
                            displayOrder: originalDisease.displayOrder,
                            filledAt: originalDisease.filledAt
                        };
                    })
                    .filter((item): item is DiseaseEntry => item !== null);
                
                if (mappedDiseases.length > 0) {
                    const recordDate = allResponses[0].createdAt 
                        ? new Date(allResponses[0].createdAt)
                        : new Date();
                    
                    const savedRecord: SavedPastHistory = {
                        id: `record_${this.patientId}`,
                        date: recordDate,
                        hasPastHistory: true,
                        diseases: mappedDiseases
                    };
                    
                    runInAction(() => {
                        this.savedRecords = [savedRecord];
                        this.editingRecordId = null;
                    });
                }
            }
            
            runInAction(() => {
                this.diseases.forEach(disease => {
                    const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
                    const defaultOption = this.getDefaultOption(disease.options);
                    disease.selectedOption = isMultiSelect ? [] : defaultOption;
                    disease.since = "";
                    disease.notes = "";
                    disease.isRisk = "No";
                    disease.planOfManagement = "";
                    disease.medicalHistoryDataId = undefined;
                    disease.filledAt = undefined;
                });
                
                this.newDiseaseName = "";
                this.duplicateError = "";
                this.hasPastHistory = null;
            });
            
            logger.info("[PastHistoryStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[PastHistoryStore] Failed to save for patient:", this.patientId, error);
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
        // ✅ FIX: Remove items that were loaded from saved data
        // Keep only the default master data items
        this.diseases = this.diseases.filter(disease => {
            // Keep items that don't have a medicalHistoryDataId (not saved yet)
            // OR items from master data (medicalHistoryMasterId > 0)
            return !disease.medicalHistoryDataId;
        });
        
        // Reset all remaining items to default state
        this.diseases.forEach(disease => {
            const isMultiSelect = disease.inputType?.toLowerCase() === "multi select";
            const defaultOption = this.getDefaultOption(disease.options);
            disease.selectedOption = isMultiSelect ? [] : defaultOption;
            disease.since = "";
            disease.notes = "";
            disease.isRisk = "No";
            disease.planOfManagement = "";
            disease.medicalHistoryDataId = undefined;
            disease.filledAt = undefined;
        });
        
        this.newDiseaseName = "";
        this.duplicateError = "";
        this.editingRecordId = null;
        this.hasPastHistory = null;
        
        logger.info("[PastHistoryStore] Form cleared - removed saved items, reset to defaults");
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
                selectedOption: "Select",
                since: "",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999,
                filledAt: undefined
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
                    
                    if (!disease.filledAt) {
                        disease.filledAt = Date.now();
                    }
                }

                const hasSelection = !this.isDiseaseEmpty(disease);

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
        visitType: string = 'ANC'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[PastHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[PastHistoryStore] Unmounting");
    }

    isDiseaseInDefaultState(index: number): boolean {
        const disease = this.diseases[index];
        if (!disease) return true;
        
        return this.isDiseaseEmpty(disease);
    }

    get activeDiseaseCount(): number {
        return this.diseases.filter(d => !this.isDiseaseEmpty(d)).length;
    }

    isDefaultOption(option: string, options: string[]): boolean {
        return option === this.getDefaultOption(options);
    }
}