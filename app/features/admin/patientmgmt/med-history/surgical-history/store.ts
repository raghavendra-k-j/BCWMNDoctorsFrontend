import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    SurgicalHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/surgical-history-service';

export interface SurgeryEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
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
    
    patientId: string | number = "";
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'ANC';  // ✅ CHANGED from 'Surg' to 'ANC'
    
    editingRecordId: string | null = null;
    
    isFirstVisit: boolean = true;
    hasExistingData: boolean = false;
    hasCheckedForData: boolean = false;
    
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
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
            isFirstVisit: observable,
            hasExistingData: observable,
            hasCheckedForData: observable,
            setHasSurgicalHistory: action,
            updateSurgeryOption: action,
            updateSurgeryNotes: action,
            updateSurgeryRisk: action,
            updateSurgeryPlanOfManagement: action,
            setActiveTab: action,
            saveSurgicalHistory: action,
            setNewSurgeryName: action,
            addCustomSurgery: action,
            clearForm: action,
            loadRecordForEditing: action,
            checkForExistingData: action,
            reset: action,
        });
    }

    reset() {
        this.hasSurgicalHistory = null;
        this.surgeries = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newSurgeryName = "";
        this.duplicateError = "";
        this.isLoading = false;
        this.loadError = null;
        this.editingRecordId = null;
        this.isFirstVisit = true;
        this.hasExistingData = false;
        this.hasCheckedForData = false;
        this.noSurgicalHistoryEntry = null;
        
        logger.info("[SurgicalHistoryStore] Store reset for new patient");
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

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
                medicalHistoryDataId: undefined,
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

        logger.debug("[SurgicalHistoryStore] Initialized surgeries from API:", this.surgeries.length);
    }

    // ✅ UPDATED: Added category parameter
    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[SurgicalHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[SurgicalHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await SurgicalHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "SURGICALHISTORY"  // ✅ NEW PARAMETER
        );

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[SurgicalHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'} - ${this.isFirstVisit ? 'First visit' : 'Subsequent visit'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[SurgicalHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    // ✅ UPDATED: Added category parameter
    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[SurgicalHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[SurgicalHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await SurgicalHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "SURGICALHISTORY"  // ✅ NEW PARAMETER
        );

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasSurgicalHistory = true;
                    
                    const allSurgeries: SurgeryEntry[] = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noSurgicalHistoryEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.surgeries.find(
                                s => s.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const selectedOptions = item.meddSelectedOption.split(",").map((s: string) => s.trim());
                            const isMultiSelect = masterItem?.inputType === "Multi Select";

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                surgery: masterItem?.surgery || "Unknown",
                                type: masterItem?.type || "single",
                                inputType: masterItem?.inputType || "Single Select",
                                options: masterItem?.options || [],
                                selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                notes: item.meddNotes || "",
                                risk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        });
                    
                    if (allSurgeries.length > 0) {
                        const firstItem = patientData[0];
                        
                        const record: SavedSurgicalHistory = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasSurgicalHistory: true,
                            surgeries: allSurgeries
                        };
                        
                        this.savedRecords = [record];
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[SurgicalHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalSurgeries: allSurgeries.length,
                        surgeries: allSurgeries.map(s => s.surgery)
                    });
                } else {
                    logger.info("[SurgicalHistoryStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[SurgicalHistoryStore] Failed to load patient data for patient", this.patientId);
            }
            this.isLoading = false;
        });
    }

    private loadRecordForEditingInternal(record: SavedSurgicalHistory) {
        this.editingRecordId = record.id;
        this.hasSurgicalHistory = record.hasSurgicalHistory;
        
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
            surgery.medicalHistoryDataId = undefined;
        });

        record.surgeries.forEach(savedSurgery => {
            const surgeryIndex = this.surgeries.findIndex(
                s => s.medicalHistoryMasterId === savedSurgery.medicalHistoryMasterId
            );
            
            if (surgeryIndex !== -1) {
                this.surgeries[surgeryIndex] = { ...savedSurgery };
            } else {
                this.surgeries.push({ ...savedSurgery });
            }
        });
        
        logger.debug("[SurgicalHistoryStore] Loaded record for editing (internal):", record.id);
    }

    loadRecordForEditing(record: SavedSurgicalHistory) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
        
        logger.debug("[SurgicalHistoryStore] Loaded record for editing and switched to ADD tab:", record.id);
    }

    setHasSurgicalHistory(value: boolean) {
        this.hasSurgicalHistory = value;
        
        if (value === false) {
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
                surgery.medicalHistoryDataId = undefined;
            });
            
            this.newSurgeryName = "";
            this.duplicateError = "";
        }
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

    // ✅ UPDATED: Added new fields to payload and category parameter to update call
    async saveSurgicalHistory() {
        this.isSaving = true;

        try {
            const activeSurgeries = this.surgeries.filter(s => {
                if (Array.isArray(s.selectedOption)) {
                    return s.selectedOption.length > 0;
                }
                const value = (s.selectedOption as string).toLowerCase();
                return value !== "" && value !== "no";
            });

            if (activeSurgeries.length === 0 && this.hasSurgicalHistory !== false) {
                logger.warn("[SurgicalHistoryStore] No active surgeries to save");
                runInAction(() => {
                    this.loadError = "Please select at least one surgery or mark 'No Surgical History'";
                });
                return false;
            }

            const existingSurgeries = activeSurgeries.filter(s => s.medicalHistoryDataId && s.medicalHistoryDataId > 0);
            const newSurgeries = activeSurgeries.filter(s => !s.medicalHistoryDataId || s.medicalHistoryDataId === 0);
            
            logger.info("[SurgicalHistoryStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveSurgeries: activeSurgeries.length,
                existingSurgeries: existingSurgeries.length,
                newSurgeries: newSurgeries.length,
                existingList: existingSurgeries.map(s => s.surgery),
                newList: newSurgeries.map(s => s.surgery)
            });
            
            // ✅ UPDATED: Added category, name, and pregnancyNumber to payload
            const createPayloadFromSurgeries = (surgeries: SurgeryEntry[]): MedicalHistoryDataPayload[] => {
                return surgeries.map(s => {
                    const selectedOptionStr = Array.isArray(s.selectedOption)
                        ? s.selectedOption.join(", ")
                        : s.selectedOption;

                    return {
                        medicalHistoryDataId: s.medicalHistoryDataId || 0,
                        facilityId: this.facilityId,
                        branchId: this.branchId,
                        patientId: this.patientId,
                        visitId: this.visitId,
                        visitType: this.visitType,
                        pregnancyNumber: 0,  // ✅ NEW FIELD
                        medicalHistoryMasterId: s.medicalHistoryMasterId,
                        category: "SURGICALHISTORY",  // ✅ NEW FIELD
                        name: s.surgery,  // ✅ NEW FIELD
                        meddSelectedOption: selectedOptionStr,
                        meddSince: "",
                        meddIsRisk: s.risk === "Yes",
                        meddNotes: s.notes || "",
                        meddPlanOfManagement: s.planOfManagement || "",
                        meddComments: ""
                    };
                });
            };

            let allResponses: any[] = [];

            if (existingSurgeries.length > 0) {
                logger.info("[SurgicalHistoryStore] Updating existing surgeries");
                const updatePayload = createPayloadFromSurgeries(existingSurgeries);
                // ✅ UPDATED: Added category parameter
                const updateResult = await SurgicalHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    "SURGICALHISTORY",  // ✅ NEW PARAMETER
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update existing surgeries: ${updateResult.getError().message}`);
                }

                const updateResponse = updateResult.getData();
                
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse && typeof updateResponse === 'object') {
                    allResponses.push(updateResponse);
                }
            }

            if (newSurgeries.length > 0) {
                logger.info("[SurgicalHistoryStore] Creating new surgeries");
                const createPayload = createPayloadFromSurgeries(newSurgeries);
                const createResult = await SurgicalHistoryService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create new surgeries: ${createResult.getError().message}`);
                }

                const createResponse = createResult.getData();
                
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse && typeof createResponse === 'object') {
                    allResponses.push(createResponse);
                }
            }

            if (this.noSurgicalHistoryEntry && this.hasSurgicalHistory === false) {
                // ✅ UPDATED: Added category, name, and pregnancyNumber
                const noHistoryPayload: MedicalHistoryDataPayload[] = [{
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,  // ✅ NEW FIELD
                    medicalHistoryMasterId: this.noSurgicalHistoryEntry.medicalHistoryMasterId,
                    category: "SURGICALHISTORY",  // ✅ NEW FIELD
                    name: "No Surgical History",  // ✅ NEW FIELD
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                }];

                const noHistoryResult = await SurgicalHistoryService.save(noHistoryPayload);
                if (noHistoryResult.isError()) {
                    throw new Error(`Failed to save "No Surgical History": ${noHistoryResult.getError().message}`);
                }
                
                const noHistoryResponse = noHistoryResult.getData();
                if (Array.isArray(noHistoryResponse)) {
                    allResponses.push(...noHistoryResponse);
                } else if (noHistoryResponse && typeof noHistoryResponse === 'object') {
                    allResponses.push(noHistoryResponse);
                }
            }

            logger.info("[SurgicalHistoryStore] Total responses collected:", allResponses.length);

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            if (allResponses.length > 0) {
                const mappedSurgeries: SurgeryEntry[] = allResponses
                    .map((responseItem: any) => {
                        const originalSurgery = activeSurgeries.find(
                            s => s.medicalHistoryMasterId === responseItem.medicalHistoryMasterId
                        );
                        
                        if (!originalSurgery) {
                            return null;
                        }

                        return {
                            medicalHistoryMasterId: originalSurgery.medicalHistoryMasterId,
                            medicalHistoryDataId: responseItem.medicalHistoryDataId,
                            surgery: originalSurgery.surgery,
                            type: originalSurgery.type,
                            inputType: originalSurgery.inputType,
                            options: originalSurgery.options,
                            selectedOption: originalSurgery.selectedOption,
                            notes: responseItem.meddNotes || originalSurgery.notes || "",
                            risk: responseItem.meddIsRisk ? "Yes" : "No",
                            planOfManagement: responseItem.meddPlanOfManagement || originalSurgery.planOfManagement || "",
                            displayOrder: originalSurgery.displayOrder
                        };
                    })
                    .filter((item): item is SurgeryEntry => item !== null);
                
                if (mappedSurgeries.length > 0) {
                    const recordDate = allResponses[0].createdAt 
                        ? new Date(allResponses[0].createdAt)
                        : new Date();
                    
                    const savedRecord: SavedSurgicalHistory = {
                        id: `record_${this.patientId}`,
                        date: recordDate,
                        hasSurgicalHistory: true,
                        surgeries: mappedSurgeries
                    };
                    
                    runInAction(() => {
                        this.savedRecords = [savedRecord];
                        this.editingRecordId = null;
                        
                        logger.info("[SurgicalHistoryStore] Updated record with", mappedSurgeries.length, "surgeries");
                    });
                }
            }
            
            runInAction(() => {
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
                    surgery.medicalHistoryDataId = undefined;
                });
                
                this.newSurgeryName = "";
                this.duplicateError = "";
                this.hasSurgicalHistory = null;
            });
            
            logger.info("[SurgicalHistoryStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[SurgicalHistoryStore] Failed to save for patient:", this.patientId, error);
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
                surgery.medicalHistoryDataId = undefined;
            });
            
            this.newSurgeryName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasSurgicalHistory = null;
        });
    }

    async clearForm() {
        await this.resetForm();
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
                medicalHistoryDataId: undefined,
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

    async mount(
        patientId: string | number,
        facilityId: number = 1, 
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'ANC'  // ✅ CHANGED default from 'Surg' to 'ANC'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[SurgicalHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[SurgicalHistoryStore] Unmounting");
    }
}