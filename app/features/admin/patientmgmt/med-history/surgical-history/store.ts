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
    
    patientId: string | number = ""; // ✅ Changed to string | number with empty default
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Surg';
    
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
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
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
        });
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

        logger.debug("[SurgicalHistoryStore] Initialized surgeries from API:", this.surgeries);
    }

    async loadPatientData() {
         if (!this.patientId || this.patientId === "") {
        logger.warn("[SurgicalHistoryStore] Cannot load patient data: invalid patientId");
        return;
    }

    runInAction(() => {
        this.isLoading = true;
    });
        const result = await SurgicalHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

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
                            hasSurgicalHistory: true,
                            surgeries: items
                                .filter(item => item.medicalHistoryMasterId !== this.noSurgicalHistoryEntry?.medicalHistoryMasterId)
                                .map(item => {
                                    const masterItem = this.surgeries.find(
                                        s => s.medicalHistoryMasterId === item.medicalHistoryMasterId
                                    );

                                    const selectedOptions = item.meddSelectedOption.split(",").map(s => s.trim());
                                    const isMultiSelect = masterItem?.inputType === "Multi Select";

                                    return {
                                        medicalHistoryMasterId: item.medicalHistoryMasterId,
                                        medicalHistoryDataId: item.medicalHistoryDataId,
                                        surgery: masterItem?.surgery || "Unknown",
                                        type: masterItem?.type || "single",
                                        inputType: masterItem?.inputType || "Single Select",
                                        options: masterItem?.options || [],
                                        selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                        notes: item.meddNotes,
                                        risk: item.meddIsRisk ? "Yes" : "No",
                                        planOfManagement: item.meddPlanOfManagement,
                                        displayOrder: masterItem?.displayOrder || 999
                                    };
                                })
                        };
                    });
                    
                    logger.info("[SurgicalHistoryStore] Loaded patient data from backend:", this.savedRecords.length, "records");
                } else {
                    logger.info("[SurgicalHistoryStore] No patient data found in backend");
                }
            } else {
                logger.warn("[SurgicalHistoryStore] Failed to load patient data:", result.getError().message);
                logger.info("[SurgicalHistoryStore] Keeping existing records:", this.savedRecords.length);
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedSurgicalHistory) {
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

        this.activeTab = "ADD";
        
        logger.debug("[SurgicalHistoryStore] Loaded record for editing:", record.id);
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

    // ✅ SAVE TO BACKEND API (NOT localStorage!)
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

            const isEditing = this.editingRecordId !== null;
            
            // ✅ Build backend payload
            const backendPayload: MedicalHistoryDataPayload[] = activeSurgeries.map(s => {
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
                    medicalHistoryMasterId: s.medicalHistoryMasterId,
                    meddSelectedOption: selectedOptionStr,
                    meddSince: "",
                    meddIsRisk: s.risk === "Yes",
                    meddNotes: s.notes || "",
                    meddPlanOfManagement: s.planOfManagement || "",
                    meddComments: ""
                };
            });

            // ✅ Add "No Surgical History" entry if needed
            if (this.noSurgicalHistoryEntry && this.hasSurgicalHistory === false) {
                backendPayload.push({
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: this.noSurgicalHistoryEntry.medicalHistoryMasterId,
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                });
            }

            // ✅ Call backend API
            let result;
            if (isEditing) {
                result = await SurgicalHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    backendPayload
                );
            } else {
                result = await SurgicalHistoryService.save(backendPayload);
            }

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.editingRecordId = null;
            });
            
            // ✅ Map API response to savedRecords
            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                const mappedSurgeries: SurgeryEntry[] = saveResponse
                    .map((responseItem: any, index: number) => {
                        const originalSurgery = activeSurgeries[index];
                        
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
                    const savedRecord: SavedSurgicalHistory = {
                        id: saveResponse[0].medicalHistoryDataId?.toString() || Date.now().toString(),
                        date: new Date(),
                        hasSurgicalHistory: true,
                        surgeries: mappedSurgeries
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
            
            // ✅ Reset form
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
                
                this.setActiveTab("LIST");
            });
            
            return true;

        } catch (error) {
            logger.error("[SurgicalHistoryStore] Failed to save:", error);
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
        visitType: string = 'Surg'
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