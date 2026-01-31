import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { 
    PersonalHistoryService, 
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/personal-history-service';

export interface HabitEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    habit: string;
    type: "yesno";
    status: "No" | "Yes";
    duration: string;
    notes: string;
    displayOrder: number;
    isReadOnly?: boolean;  // ✅ NEW: Track if this habit is read-only (previously saved)
}

export interface SavedPersonalHistory {
    id: string;
    date: Date;
    habits: HabitEntry[];
}

export class PersonalHistoryStore {
    habits: HabitEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedPersonalHistory[] = [];
    isSaving: boolean = false;
    newHabitName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    
    patientId: string | number = "";
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Pers';
    
    editingRecordId: string | null = null;
    
    // ✅ NEW: Workflow state management
    isFirstVisit: boolean = true;
    hasExistingData: boolean = false;
    hasCheckedForData: boolean = false;
    
    private noPersonalHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            habits: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newHabitName: observable,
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
            updateHabitStatus: action,
            updateHabitDuration: action,
            updateHabitNotes: action,
            setActiveTab: action,
            savePersonalHistory: action,
            setNewHabitName: action,
            addCustomHabit: action,
            clearForm: action,
            loadRecordForEditing: action,
            checkForExistingData: action,
            reset: action,
        });
    }

    // ✅ NEW: Reset method to clear all data when switching patients
    reset() {
        this.habits = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newHabitName = "";
        this.duplicateError = "";
        this.isLoading = false;
        this.loadError = null;
        this.editingRecordId = null;
        this.isFirstVisit = true;
        this.hasExistingData = false;
        this.hasCheckedForData = false;
        this.noPersonalHistoryEntry = null;
        
        logger.info("[PersonalHistoryStore] Store reset for new patient");
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const result = await PersonalHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeHabitsFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[PersonalHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeHabitsFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noPersonalHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no personal history"
        ) || null;

        const actualHabits = masterData.filter(
            item => item.name.toLowerCase() !== "no personal history"
        );

        const sortedData = [...actualHabits].sort((a, b) => a.displayOrder - b.displayOrder);

        const habitMap = new Map<number, HabitEntry>();

        sortedData.forEach(item => {
            if (habitMap.has(item.medicalHistoryMasterId)) {
                return;
            }

            habitMap.set(item.medicalHistoryMasterId, {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                habit: item.name,
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: item.displayOrder,
                isReadOnly: false  // ✅ NEW: Default to editable
            });
        });

        this.habits = Array.from(habitMap.values());

        logger.debug("[PersonalHistoryStore] Initialized habits from API:", this.habits.length);
    }

    // ✅ NEW: Check for existing data without loading it
    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[PersonalHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[PersonalHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await PersonalHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[PersonalHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'} - ${this.isFirstVisit ? 'First visit' : 'Subsequent visit'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[PersonalHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    // ✅ NEW: Sanitize duration to remove date values
    private sanitizeDuration(duration: string): string {
        if (!duration) return "";
        
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        if (datePattern.test(duration)) {
            logger.warn("[PersonalHistoryStore] Found date in duration field, clearing:", duration);
            return "";
        }
        
        return duration;
    }

    // ✅ UPDATED: Load patient data and mark existing habits as read-only
    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[PersonalHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[PersonalHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await PersonalHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    // ✅ Load existing habits and mark them as read-only
                    const savedHabits = patientData
                        .filter(item => item.medicalHistoryMasterId !== this.noPersonalHistoryEntry?.medicalHistoryMasterId)
                        .map(item => {
                            const masterItem = this.habits.find(
                                h => h.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const cleanDuration = this.sanitizeDuration(item.meddSince || "");

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                habit: masterItem?.habit || "Unknown",
                                type: "yesno" as const,
                                status: item.meddSelectedOption === "Yes" ? "Yes" : "No",
                                duration: cleanDuration,
                                notes: item.meddNotes || "",
                                displayOrder: masterItem?.displayOrder || 999,
                                isReadOnly: true  // ✅ CRITICAL: Mark saved habits as read-only
                            };
                        });
                    
                    // ✅ Update habits list with saved data marked as read-only
                    this.habits.forEach(habit => {
                        const savedHabit = savedHabits.find(
                            sh => sh.medicalHistoryMasterId === habit.medicalHistoryMasterId
                        );
                        
                        if (savedHabit) {
                            // Update with saved data and mark as read-only
                            habit.medicalHistoryDataId = savedHabit.medicalHistoryDataId;
                            habit.status = savedHabit.status;
                            habit.duration = savedHabit.duration;
                            habit.notes = savedHabit.notes;
                            habit.isReadOnly = true;  // ✅ Mark as read-only
                        } else {
                            // Keep as editable for new entries
                            habit.isReadOnly = false;
                        }
                    });
                    
                    logger.info("[PersonalHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        savedHabits: savedHabits.length,
                        readOnlyHabits: this.habits.filter(h => h.isReadOnly).length
                    });
                } else {
                    logger.info("[PersonalHistoryStore] No patient data found for patient", this.patientId);
                }
            } else {
                logger.warn("[PersonalHistoryStore] Failed to load patient data for patient", this.patientId);
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedPersonalHistory) {
        // ✅ Personal History doesn't support editing - this is intentionally disabled
        logger.warn("[PersonalHistoryStore] Editing is not supported for Personal History");
    }

    updateHabitStatus(index: number, status: "No" | "Yes") {
        const habit = this.habits[index];
        
        // ✅ CRITICAL: Prevent editing read-only habits
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        this.habits[index].status = status;
        
        if (status === "No") {
            this.habits[index].duration = "";
            this.habits[index].notes = "";
        }
    }

    updateHabitDuration(index: number, value: string) {
        const habit = this.habits[index];
        
        // ✅ CRITICAL: Prevent editing read-only habits
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        this.habits[index].duration = value;
    }

    updateHabitNotes(index: number, value: string) {
        const habit = this.habits[index];
        
        // ✅ CRITICAL: Prevent editing read-only habits
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        this.habits[index].notes = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    // ✅ UPDATED: Save with URL parameters, only save NEW habits (non-read-only)
    async savePersonalHistory() {
        this.isSaving = true;

        try {
            // ✅ CRITICAL: Only save habits that are NOT read-only and have status "Yes"
            const newActiveHabits = this.habits.filter(h => 
                h.status === "Yes" && !h.isReadOnly
            );

            if (newActiveHabits.length === 0) {
                logger.warn("[PersonalHistoryStore] No new habits to save");
                runInAction(() => {
                    this.loadError = "Please add at least one new habit";
                });
                return false;
            }
            
            logger.info("[PersonalHistoryStore] Preparing save:", {
                patientId: this.patientId,
                newHabitsCount: newActiveHabits.length,
                readOnlyHabitsCount: this.habits.filter(h => h.isReadOnly).length
            });
            
            const backendPayload: MedicalHistoryDataPayload[] = newActiveHabits.map(h => {
                return {
                    medicalHistoryDataId: 0,  // Always 0 for new habits
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: h.medicalHistoryMasterId,
                    meddSelectedOption: h.status,
                    meddSince: h.duration || "",
                    meddIsRisk: false,
                    meddNotes: h.notes || "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                };
            });

            // ✅ Use save method with patientId, visitId, visitType
            const result = await PersonalHistoryService.save(
                this.patientId,
                this.visitId,
                this.visitType,
                backendPayload
            );

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.isFirstVisit = false;
                this.hasExistingData = true;
                this.hasCheckedForData = true;
            });
            
            // ✅ Mark newly saved habits as read-only
            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                runInAction(() => {
                    newActiveHabits.forEach((habit, index) => {
                        const responseItem = saveResponse[index];
                        if (responseItem) {
                            const habitIndex = this.habits.findIndex(
                                h => h.medicalHistoryMasterId === habit.medicalHistoryMasterId
                            );
                            
                            if (habitIndex !== -1) {
                                this.habits[habitIndex].medicalHistoryDataId = responseItem.medicalHistoryDataId;
                                this.habits[habitIndex].isReadOnly = true;  // ✅ Mark as read-only
                            }
                        }
                    });
                });
                
                logger.info("[PersonalHistoryStore] Marked", newActiveHabits.length, "habits as read-only");
            }
            
            // ✅ Reset only non-read-only habits
            runInAction(() => {
                this.habits.forEach(habit => {
                    if (!habit.isReadOnly) {
                        habit.status = "No";
                        habit.duration = "";
                        habit.notes = "";
                        habit.medicalHistoryDataId = undefined;
                    }
                });
                
                this.newHabitName = "";
                this.duplicateError = "";
                this.editingRecordId = null;
            });
            
            logger.info("[PersonalHistoryStore] Save completed successfully for patient:", this.patientId);
            return true;

        } catch (error) {
            logger.error("[PersonalHistoryStore] Failed to save for patient:", this.patientId, error);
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
            // ✅ Only reset non-read-only habits
            this.habits.forEach(habit => {
                if (!habit.isReadOnly) {
                    habit.status = "No";
                    habit.duration = "";
                    habit.notes = "";
                    habit.medicalHistoryDataId = undefined;
                }
            });
            
            this.newHabitName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    deleteSavedRecord(id: string) {
        this.savedRecords = this.savedRecords.filter(r => r.id !== id);
    }

    setNewHabitName(name: string) {
        this.newHabitName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomHabit() {
        if (this.newHabitName.trim()) {
            const existingHabit = this.habits.find(
                h => h.habit.toLowerCase() === this.newHabitName.trim().toLowerCase()
            );

            if (existingHabit) {
                this.duplicateError = `"${existingHabit.habit}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newHabit: HabitEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                habit: this.newHabitName.trim(),
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: 999,
                isReadOnly: false
            };
            this.habits.push(newHabit);
            this.newHabitName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const habitsDescription = this.habits
            .filter(h => !h.isReadOnly)  // ✅ Only include editable habits
            .map(item => `- ${item.habit}: "Yes" or "No"`)
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their personal habits and lifestyle. Extract the relevant habits from their speech.

Available habits:
${habitsDescription}

For each habit mentioned, extract:
- habit: The habit name (must match one from the list above)
- status: "Yes" or "No" (does the patient have this habit?)
- duration: Duration or frequency (e.g., "5 years", "daily", "occasionally")
- notes: Any additional notes mentioned

Return ONLY a valid JSON object with this structure:
{
    "habits": {
        "<habit_name>": {
            "status": "Yes" | "No",
            "duration": "<duration or frequency>",
            "notes": "<any notes>"
        }
    }
}`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PersonalHistoryStore] Received transcription data:", data);
        
        const habits = data.habits as JsonObject | undefined;
        if (!habits || typeof habits !== 'object') {
            logger.warn("[PersonalHistoryStore] No habits found in transcription data");
            return;
        }

        runInAction(() => {
            for (const [habitName, habitData] of Object.entries(habits)) {
                if (!habitData || typeof habitData !== 'object') continue;

                const habitIndex = this.habits.findIndex(
                    h => h.habit.toLowerCase() === habitName.toLowerCase()
                );
                
                if (habitIndex === -1) {
                    logger.warn(`[PersonalHistoryStore] Unknown habit: ${habitName}`);
                    continue;
                }

                const habit = this.habits[habitIndex];
                
                // ✅ Skip read-only habits
                if (habit.isReadOnly) {
                    logger.warn(`[PersonalHistoryStore] Skipping read-only habit: ${habitName}`);
                    continue;
                }

                const hab = habitData as JsonObject;

                if (hab.status === 'Yes' || hab.status === 'No') {
                    habit.status = hab.status;
                }

                if (habit.status === 'Yes') {
                    if (hab.duration && typeof hab.duration === 'string') {
                        habit.duration = hab.duration;
                    }
                    if (hab.notes && typeof hab.notes === 'string') {
                        habit.notes = hab.notes;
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
        visitType: string = 'Pers'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;
        
        logger.info("[PersonalHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[PersonalHistoryStore] Unmounting");
    }
}