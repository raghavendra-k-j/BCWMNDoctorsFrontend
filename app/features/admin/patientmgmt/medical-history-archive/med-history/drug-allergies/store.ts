import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    DrugAllergiesService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/drug-allergies-service';

export interface AllergyEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    allergen: string;
    type: "yesno";
    status: "No" | "Yes";
    notes: string;
    isRisk: "Yes" | "No";
    planOfManagement: string;
    displayOrder: number;
}

export interface SavedDrugAllergies {
    id: string;
    date: Date;
    hasDrugAllergies: boolean;
    allergies: AllergyEntry[];
}

export class DrugAllergiesStore {
    hasDrugAllergies: boolean | null = null;
    allergies: AllergyEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedDrugAllergies[] = [];
    isSaving: boolean = false;
    newAllergenName: string = "";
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
    
    private noDrugAllergiesEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasDrugAllergies: observable,
            allergies: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newAllergenName: observable,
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
            setHasDrugAllergies: action,
            updateAllergyStatus: action,
            updateAllergyNotes: action,
            updateAllergyIsRisk: action,
            updateAllergyPlanOfManagement: action,
            setActiveTab: action,
            saveDrugAllergies: action,
            setNewAllergenName: action,
            addCustomAllergen: action,
            clearForm: action,
            loadRecordForEditing: action,
            checkForExistingData: action,
            reset: action,
            setSearchQuery: action,
            searchAllergies: action,
            addAllergyFromSearch: action,
        });
    }

    reset() {
        this.hasDrugAllergies = null;
        this.allergies = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newAllergenName = "";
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
        this.noDrugAllergiesEntry = null;
        
        logger.info("[DrugAllergiesStore] Store reset for new patient");
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const defaultResult = await DrugAllergiesService.getMasterData(false);
        const allResult = await DrugAllergiesService.getMasterData(true);

        runInAction(() => {
            if (defaultResult.isData()) {
                const masterData = defaultResult.getData();
                this.initializeAllergiesFromAPI(masterData);
                logger.info("[DrugAllergiesStore] Loaded default allergies:", masterData.length);
            } else {
                this.loadError = defaultResult.getError().message;
                logger.error("[DrugAllergiesStore] Failed to load master data:", this.loadError);
            }
            
            if (allResult.isData()) {
                this.allMasterData = allResult.getData();
                logger.info("[DrugAllergiesStore] Loaded all master data for search:", this.allMasterData.length);
            }
            
            this.isLoading = false;
        });
    }

    private initializeAllergiesFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noDrugAllergiesEntry = masterData.find(
            item => item?.name?.toLowerCase() === "no drug allergies" || 
                    item?.name?.toLowerCase() === "no known drug allergies"
        ) || null;

        const actualAllergies = masterData.filter(
            item => item?.name && 
                    item.name.toLowerCase() !== "no drug allergies" && 
                    item.name.toLowerCase() !== "no known drug allergies"
        );

        const sortedData = [...actualAllergies].sort((a, b) => a.displayOrder - b.displayOrder);

        this.allergies = sortedData.map(item => ({
            medicalHistoryMasterId: item.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            allergen: item.name,
            type: "yesno",
            status: "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: item.displayOrder
        }));

        logger.debug("[DrugAllergiesStore] Initialized allergies from API:", this.allergies.length);
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
        
        if (query.trim().length >= 2) {
            this.searchAllergies(query);
        } else {
            this.searchResults = [];
        }
    }

    searchAllergies(query: string) {
        if (!query.trim()) {
            this.searchResults = [];
            return;
        }

        runInAction(() => {
            this.isSearching = true;
        });

        const filtered = this.allMasterData.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) &&
            item.name.toLowerCase() !== "no drug allergies" &&
            item.name.toLowerCase() !== "no known drug allergies" &&
            !this.allergies.some(a => a.medicalHistoryMasterId === item.medicalHistoryMasterId)
        );

        runInAction(() => {
            this.searchResults = filtered;
            this.isSearching = false;
            logger.debug("[DrugAllergiesStore] Search results for", query, ":", filtered.length);
        });
    }

    addAllergyFromSearch(masterItem: MedicalHistoryMasterItem) {
        const exists = this.allergies.some(
            a => a.medicalHistoryMasterId === masterItem.medicalHistoryMasterId
        );

        if (exists) {
            logger.warn("[DrugAllergiesStore] Allergy already exists:", masterItem.name);
            this.duplicateError = `"${masterItem.name}" is already in the list`;
            setTimeout(() => {
                this.duplicateError = "";
            }, 3000);
            return false;
        }

        const newAllergy: AllergyEntry = {
            medicalHistoryMasterId: masterItem.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            allergen: masterItem.name,
            type: "yesno",
            status: "No",
            notes: "",
            isRisk: "No",
            planOfManagement: "",
            displayOrder: masterItem.displayOrder
        };

        this.allergies.push(newAllergy);
        this.allergies.sort((a, b) => a.displayOrder - b.displayOrder);
        
        this.searchQuery = "";
        this.searchResults = [];
        
        logger.info("[DrugAllergiesStore] Added allergy from search:", masterItem.name);
        return true;
    }

    // ✅ FIXED: Combined check and load into one method
    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[DrugAllergiesStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[DrugAllergiesStore] Checking for existing patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await DrugAllergiesService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "Drug Allergies"
        );

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                // ✅ FIXED: Load the data immediately if it exists
                if (patientData.length > 0) {
                    this.hasDrugAllergies = true;
                    
                    const allAllergies: AllergyEntry[] = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noDrugAllergiesEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.allergies.find(
                                a => a.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                allergen: masterItem?.allergen || "Unknown",
                                type: "yesno" as const,
                                status: item.meddSelectedOption === "Yes" ? "Yes" : "No" as "Yes" | "No",
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No" as "Yes" | "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        });
                    
                    if (allAllergies.length > 0) {
                        const firstItem = patientData[0];
                        
                        const record: SavedDrugAllergies = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasDrugAllergies: true,
                            allergies: allAllergies
                        };
                        
                        this.savedRecords = [record];
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[DrugAllergiesStore] Loaded existing patient data:", {
                        patientId: this.patientId,
                        totalAllergies: allAllergies.length
                    });
                } else {
                    logger.info(`[DrugAllergiesStore] Patient ${this.patientId}: No existing data`);
                }
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[DrugAllergiesStore] Could not check for data, assuming first visit");
            }
            
            this.isLoading = false;
        });
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[DrugAllergiesStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[DrugAllergiesStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await DrugAllergiesService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "Drug Allergies"
        );

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    this.hasDrugAllergies = true;
                    
                    const allAllergies: AllergyEntry[] = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noDrugAllergiesEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.allergies.find(
                                a => a.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                allergen: masterItem?.allergen || "Unknown",
                                type: "yesno" as const,
                                status: item.meddSelectedOption === "Yes" ? "Yes" : "No" as "Yes" | "No",
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No" as "Yes" | "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        });
                    
                    if (allAllergies.length > 0) {
                        const firstItem = patientData[0];
                        
                        const record: SavedDrugAllergies = {
                            id: `record_${this.patientId}`,
                            date: new Date(firstItem.createdAt || firstItem.updatedAt || new Date()),
                            hasDrugAllergies: true,
                            allergies: allAllergies
                        };
                        
                        this.savedRecords = [record];
                        this.loadRecordForEditingInternal(record);
                    }
                    
                    logger.info("[DrugAllergiesStore] Loaded patient data:", {
                        patientId: this.patientId,
                        totalAllergies: allAllergies.length
                    });
                }
            }
            this.isLoading = false;
        });
    }

    private loadRecordForEditingInternal(record: SavedDrugAllergies) {
        this.editingRecordId = record.id;
        this.hasDrugAllergies = record.hasDrugAllergies;
        
        // ✅ Reset all allergies to "No" first
        this.allergies.forEach(allergy => {
            allergy.status = "No";
            allergy.notes = "";
            allergy.isRisk = "No";
            allergy.planOfManagement = "";
            allergy.medicalHistoryDataId = undefined;
        });

        // ✅ Then apply saved data
        record.allergies.forEach(savedAllergy => {
            const allergyIndex = this.allergies.findIndex(
                a => a.medicalHistoryMasterId === savedAllergy.medicalHistoryMasterId
            );
            
            if (allergyIndex !== -1) {
                this.allergies[allergyIndex] = { ...savedAllergy };
            } else {
                // ✅ Add allergy if it doesn't exist in the default list
                this.allergies.push({ ...savedAllergy });
            }
        });
        
        logger.info("[DrugAllergiesStore] Loaded record for editing");
    }

    loadRecordForEditing(record: SavedDrugAllergies) {
        this.loadRecordForEditingInternal(record);
        this.activeTab = "ADD";
    }

    setHasDrugAllergies(value: boolean) {
        this.hasDrugAllergies = value;
        
        if (value === false) {
            this.allergies.forEach(allergy => {
                allergy.status = "No";
                allergy.notes = "";
                allergy.isRisk = "No";
                allergy.planOfManagement = "";
                allergy.medicalHistoryDataId = undefined;
            });
            
            this.newAllergenName = "";
            this.duplicateError = "";
        }
    }

    updateAllergyStatus(index: number, status: "No" | "Yes") {
        if (this.allergies[index]) {
            this.allergies[index].status = status;
            
            if (status === "No") {
                this.allergies[index].notes = "";
                this.allergies[index].isRisk = "No";
                this.allergies[index].planOfManagement = "";
            }
        }
    }

    updateAllergyNotes(index: number, value: string) {
        if (this.allergies[index]) {
            this.allergies[index].notes = value;
        }
    }

    updateAllergyIsRisk(index: number, risk: "Yes" | "No") {
        if (this.allergies[index]) {
            this.allergies[index].isRisk = risk;
        }
    }

    updateAllergyPlanOfManagement(index: number, value: string) {
        if (this.allergies[index]) {
            this.allergies[index].planOfManagement = value;
        }
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
        
        // ✅ REMOVED: No longer needed since data is loaded on mount
        // if (tab === "LIST" && this.savedRecords.length === 0) {
        //     this.loadPatientData();
        // }
    }

    async saveDrugAllergies() {
        this.isSaving = true;

        try {
            const activeAllergies = this.allergies.filter(a => a.status === "Yes");

            if (activeAllergies.length === 0 && this.hasDrugAllergies !== false) {
                logger.warn("[DrugAllergiesStore] No active allergies to save");
                runInAction(() => {
                    this.loadError = "Please select at least one allergy or mark 'No Drug Allergies'";
                });
                return false;
            }

            const existingAllergies = activeAllergies.filter(a => a.medicalHistoryDataId && a.medicalHistoryDataId > 0);
            const newAllergies = activeAllergies.filter(a => !a.medicalHistoryDataId || a.medicalHistoryDataId === 0);
            
            logger.info("[DrugAllergiesStore] Preparing save:", {
                patientId: this.patientId,
                totalActiveAllergies: activeAllergies.length,
                existingAllergies: existingAllergies.length,
                newAllergies: newAllergies.length
            });
            
            const createPayloadFromAllergies = (allergies: AllergyEntry[]): MedicalHistoryDataPayload[] => {
                return allergies.map(a => ({
                    medicalHistoryDataId: a.medicalHistoryDataId || 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: a.medicalHistoryMasterId,
                    category: "Drug Allergies",
                    name: a.allergen,
                    meddSelectedOption: a.status,
                    meddSince: "",
                    meddIsRisk: a.isRisk === "Yes",
                    meddNotes: a.notes || "",
                    meddPlanOfManagement: a.planOfManagement || "",
                    meddComments: ""
                }));
            };

            let allResponses: any[] = [];

            if (existingAllergies.length > 0) {
                const updatePayload = createPayloadFromAllergies(existingAllergies);
                const updateResult = await DrugAllergiesService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    "Drug Allergies",
                    updatePayload
                );

                if (updateResult.isError()) {
                    throw new Error(`Failed to update: ${updateResult.getError().message}`);
                }

                const updateResponse = updateResult.getData();
                if (Array.isArray(updateResponse)) {
                    allResponses.push(...updateResponse);
                } else if (updateResponse) {
                    allResponses.push(updateResponse);
                }
            }

            if (newAllergies.length > 0) {
                const createPayload = createPayloadFromAllergies(newAllergies);
                const createResult = await DrugAllergiesService.save(createPayload);

                if (createResult.isError()) {
                    throw new Error(`Failed to create: ${createResult.getError().message}`);
                }

                const createResponse = createResult.getData();
                if (Array.isArray(createResponse)) {
                    allResponses.push(...createResponse);
                } else if (createResponse) {
                    allResponses.push(createResponse);
                }
            }

            if (this.noDrugAllergiesEntry && this.hasDrugAllergies === false) {
                const noAllergiesPayload: MedicalHistoryDataPayload[] = [{
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: this.noDrugAllergiesEntry.medicalHistoryMasterId,
                    category: "Drug Allergies",
                    name: "No Drug Allergies",
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                }];

                const noAllergiesResult = await DrugAllergiesService.save(noAllergiesPayload);
                if (noAllergiesResult.isError()) {
                    throw new Error(`Failed to save "No Drug Allergies": ${noAllergiesResult.getError().message}`);
                }
            }

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
                
                // ✅ Reset form after save
                this.allergies.forEach(allergy => {
                    allergy.status = "No";
                    allergy.notes = "";
                    allergy.isRisk = "No";
                    allergy.planOfManagement = "";
                    allergy.medicalHistoryDataId = undefined;
                });
                
                this.newAllergenName = "";
                this.duplicateError = "";
                this.hasDrugAllergies = null;
            });
            
            // ✅ FIXED: Reload patient data after save to show in UI
            await this.loadPatientData();
            
            logger.info("[DrugAllergiesStore] Save completed");
            return true;

        } catch (error) {
            logger.error("[DrugAllergiesStore] Save failed:", error);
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
            this.allergies.forEach(allergy => {
                allergy.status = "No";
                allergy.notes = "";
                allergy.isRisk = "No";
                allergy.planOfManagement = "";
                allergy.medicalHistoryDataId = undefined;
            });
            
            this.newAllergenName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasDrugAllergies = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    clearAllRecords() {
        this.savedRecords = [];
    }

    setNewAllergenName(name: string) {
        this.newAllergenName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomAllergen() {
        if (this.newAllergenName.trim()) {
            const existingAllergen = this.allergies.find(
                a => a.allergen?.toLowerCase() === this.newAllergenName.trim().toLowerCase()
            );

            if (existingAllergen) {
                this.duplicateError = `"${existingAllergen.allergen}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newAllergen: AllergyEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                allergen: this.newAllergenName.trim(),
                type: "yesno",
                status: "No",
                notes: "",
                isRisk: "No",
                planOfManagement: "",
                displayOrder: 999
            };
            this.allergies.push(newAllergen);
            this.newAllergenName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const allergiesDescription = this.allergies
            .map(item => `- ${item.allergen}: "Yes" or "No"`)
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their drug allergies. Extract the relevant allergens from their speech.

Available drug allergens:
${allergiesDescription}

For each allergen mentioned, extract:
- allergen: The allergen name (must match one from the list above)
- status: "Yes" or "No"
- notes: Any additional notes about the reaction
- isRisk: "Yes" or "No"
- planOfManagement: Any treatment or avoidance plan mentioned

Return ONLY a valid JSON object with this structure:
{
    "allergies": {
        "<allergen_name>": {
            "status": "Yes" | "No",
            "notes": "<reaction description>",
            "isRisk": "Yes" | "No",
            "planOfManagement": "<management plan>"
        }
    }
}`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[DrugAllergiesStore] Received transcription data:", data);
        
        const allergies = data.allergies as JsonObject | undefined;
        if (!allergies || typeof allergies !== 'object') {
            logger.warn("[DrugAllergiesStore] No allergies found in transcription data");
            return;
        }

        runInAction(() => {
            this.hasDrugAllergies = true;

            for (const [allergenName, allergyData] of Object.entries(allergies)) {
                if (!allergyData || typeof allergyData !== 'object') continue;

                const allergyIndex = this.allergies.findIndex(
                    a => a.allergen?.toLowerCase() === allergenName.toLowerCase()
                );
                
                if (allergyIndex === -1) continue;

                const allerg = allergyData as JsonObject;
                const allergy = this.allergies[allergyIndex];

                if (allerg.status === 'Yes' || allerg.status === 'No') {
                    allergy.status = allerg.status;
                }

                if (allergy.status === 'Yes') {
                    if (allerg.notes && typeof allerg.notes === 'string') {
                        allergy.notes = allerg.notes;
                    }
                    if (allerg.isRisk === 'Yes' || allerg.isRisk === 'No') {
                        allergy.isRisk = allerg.isRisk;
                    }
                    if (allerg.planOfManagement && typeof allerg.planOfManagement === 'string') {
                        allergy.planOfManagement = allerg.planOfManagement;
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
        
        logger.info("[DrugAllergiesStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        // ✅ FIXED: Now loads patient data immediately if it exists
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[DrugAllergiesStore] Unmounting");
    }
}