import { makeObservable, observable, action, runInAction, computed } from "mobx";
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
    type: "singleselect" | "freetext" | "multiselect";
    options: string[];
    defaultOption: string;
    status: string;
    duration: string;
    notes: string;
    displayOrder: number;
    isReadOnly?: boolean;
    filledAt?: number; // ✅ ADDED
}

export interface SavedPersonalHistory {
    id: string;
    date: Date;
    habits: HabitEntry[];
}

export class PersonalHistoryStore {
    hasPersonalHistory: boolean | null = null;
    habits: HabitEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedPersonalHistory[] = [];
    isSaving: boolean = false;
    newHabitName: string = "";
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
    
    private noPersonalHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            hasPersonalHistory: observable,
            habits: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newHabitName: observable,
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
            sortedHabits: computed, // ✅ ADDED
            setHasPersonalHistory: action,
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
            setSearchQuery: action,
            searchHabits: action,
            addHabitFromSearch: action,
        });
    }

    // ✅ ADDED: Move to top ONLY after save
   get sortedHabits(): HabitEntry[] {
    const editableHabits = this.habits.filter(h => !h.isReadOnly);
    const readOnlyHabits = this.habits.filter(h => h.isReadOnly);
    
    editableHabits.sort((a, b) => a.displayOrder - b.displayOrder);
    readOnlyHabits.sort((a, b) => a.displayOrder - b.displayOrder);
    
    return [...readOnlyHabits, ...editableHabits];
}
    // ✅ ADDED: Helper to check if habit is empty
    private isHabitEmpty(habit: HabitEntry): boolean {
        if (habit.type === "freetext") {
            return habit.status.trim() === "";
        }
        return this.isNegativeStatus(habit.status);
    }

    private isNegativeStatus(status: string): boolean {
        const normalized = status.toLowerCase().trim();
        return normalized === "" || normalized === "no" || normalized === "nil" || normalized === "none" || normalized === "n/a" || normalized === "na";
    }

    private findNegativeOption(options: string[]): string {
        if (options.length === 0) return "No";
        
        const negativeKeywords = ["no", "nil", "none", "n/a", "na", "not applicable"];
        
        for (const keyword of negativeKeywords) {
            const found = options.find(opt => opt.toLowerCase().trim() === keyword);
            if (found) {
                logger.debug("[PersonalHistoryStore] Found negative option:", found, "from", options);
                return found;
            }
        }
        
        logger.debug("[PersonalHistoryStore] No negative option found, using first:", options[0], "from", options);
        return options[0];
    }

    setHasPersonalHistory(value: boolean) {
        this.hasPersonalHistory = value;
        
        if (value === false) {
            this.habits.forEach(habit => {
                if (!habit.isReadOnly) {
                    habit.status = habit.defaultOption;
                    habit.duration = "";
                    habit.notes = "";
                    habit.filledAt = undefined; // ✅ ADDED
                }
            });
        }
    }

    reset() {
        this.hasPersonalHistory = null;
        this.habits = [];
        this.activeTab = "ADD";
        this.savedRecords = [];
        this.isSaving = false;
        this.newHabitName = "";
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
        this.noPersonalHistoryEntry = null;
        
        logger.info("[PersonalHistoryStore] Store reset for new patient");
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const defaultResult = await PersonalHistoryService.getMasterData(false);
        const allResult = await PersonalHistoryService.getMasterData(true);

        runInAction(() => {
            if (defaultResult.isData()) {
                const masterData = defaultResult.getData();
                this.initializeHabitsFromAPI(masterData);
                logger.info("[PersonalHistoryStore] Loaded default habits:", masterData.length);
            } else {
                this.loadError = defaultResult.getError().message;
                logger.error("[PersonalHistoryStore] Failed to load master data:", this.loadError);
            }
            
            if (allResult.isData()) {
                this.allMasterData = allResult.getData();
                logger.info("[PersonalHistoryStore] Loaded all master data for search:", this.allMasterData.length);
            }
            
            this.isLoading = false;
        });
    }

    private mapInputType(inputType: string): "singleselect" | "freetext" | "multiselect" {
        const normalized = inputType.toLowerCase().trim();
        
        if (normalized === "free text" || normalized === "freetext") {
            return "freetext";
        } else if (normalized === "multi select" || normalized === "multiselect") {
            return "multiselect";
        } else {
            return "singleselect";
        }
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

            const inputType = this.mapInputType(item.inputType);

            const options = item.options 
                ? item.options.split(",").map(o => o.trim()).filter(Boolean)
                : [];

            let defaultOption = "";
            if (inputType === "freetext") {
                defaultOption = "";
            } else {
                defaultOption = this.findNegativeOption(options);
            }

            habitMap.set(item.medicalHistoryMasterId, {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                habit: item.name,
                type: inputType,
                options: options,
                defaultOption: defaultOption,
                status: defaultOption,
                duration: "",
                notes: "",
                displayOrder: item.displayOrder,
                isReadOnly: false,
                filledAt: undefined // ✅ ADDED
            });
        });

        this.habits = Array.from(habitMap.values());

        logger.debug("[PersonalHistoryStore] Initialized habits from API:", this.habits.length);
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
        
        if (query.trim().length >= 2) {
            this.searchHabits(query);
        } else {
            this.searchResults = [];
        }
    }

    searchHabits(query: string) {
        if (!query.trim()) {
            this.searchResults = [];
            return;
        }

        runInAction(() => {
            this.isSearching = true;
        });

        const filtered = this.allMasterData.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) &&
            item.name.toLowerCase() !== "no personal history" &&
            !this.habits.some(h => h.medicalHistoryMasterId === item.medicalHistoryMasterId)
        );

        runInAction(() => {
            this.searchResults = filtered;
            this.isSearching = false;
            logger.debug("[PersonalHistoryStore] Search results for", query, ":", filtered.length);
        });
    }

    addHabitFromSearch(masterItem: MedicalHistoryMasterItem) {
        const exists = this.habits.some(
            h => h.medicalHistoryMasterId === masterItem.medicalHistoryMasterId
        );

        if (exists) {
            logger.warn("[PersonalHistoryStore] Habit already exists:", masterItem.name);
            this.duplicateError = `"${masterItem.name}" is already in the list`;
            setTimeout(() => {
                this.duplicateError = "";
            }, 3000);
            return false;
        }

        const inputType = this.mapInputType(masterItem.inputType);

        const options = masterItem.options 
            ? masterItem.options.split(",").map(o => o.trim()).filter(Boolean)
            : [];

        let defaultOption = "";
        if (inputType === "freetext") {
            defaultOption = "";
        } else {
            defaultOption = this.findNegativeOption(options);
        }

        const newHabit: HabitEntry = {
            medicalHistoryMasterId: masterItem.medicalHistoryMasterId,
            medicalHistoryDataId: undefined,
            habit: masterItem.name,
            type: inputType,
            options: options,
            defaultOption: defaultOption,
            status: defaultOption,
            duration: "",
            notes: "",
            displayOrder: masterItem.displayOrder,
            isReadOnly: false,
            filledAt: undefined // ✅ ADDED
        };

        this.habits.push(newHabit);
        this.habits.sort((a, b) => a.displayOrder - b.displayOrder);
        
        this.searchQuery = "";
        this.searchResults = [];
        
        logger.info("[PersonalHistoryStore] Added habit from search:", masterItem.name);
        return true;
    }

    async checkForExistingData() {
        if (this.hasCheckedForData) {
            return;
        }

        if (!this.patientId || this.patientId === "") {
            logger.warn("[PersonalHistoryStore] Cannot check for patient data: invalid patientId");
            return;
        }

        logger.info("[PersonalHistoryStore] Checking for existing patient data for:", this.patientId);

        const result = await PersonalHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "PERSONALHISTORY"
        );

        runInAction(() => {
            this.hasCheckedForData = true;

            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                
                logger.info(`[PersonalHistoryStore] Patient ${this.patientId}: ${this.hasExistingData ? 'Found existing data' : 'No existing data'}`);
            } else {
                this.hasExistingData = false;
                this.isFirstVisit = true;
                logger.warn("[PersonalHistoryStore] Could not check for data, assuming first visit");
            }
        });
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[PersonalHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        logger.info("[PersonalHistoryStore] Loading patient data for:", this.patientId);

        runInAction(() => {
            this.isLoading = true;
        });

        const result = await PersonalHistoryService.getPatientData(
            this.patientId, 
            this.visitId, 
            this.visitType,
            "PERSONALHISTORY"
        );

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();
                
                this.hasExistingData = patientData.length > 0;
                this.isFirstVisit = !this.hasExistingData;
                this.hasCheckedForData = true;
                
                if (patientData.length > 0) {
                    // ✅ UPDATED: Add filledAt timestamps
                    let fillTimestamp = Date.now();
                    
                    patientData.forEach(item => {
                        const habitIndex = this.habits.findIndex(
                            h => h.medicalHistoryMasterId === item.medicalHistoryMasterId
                        );

                        if (habitIndex !== -1) {
                            let duration = item.meddSince || "";
                            
                            if (/^\d{4}-\d{2}-\d{2}$/.test(duration)) {
                                const year = duration.split("-")[0];
                                const yearNum = parseInt(year);
                                
                                if (yearNum >= 2000 && yearNum < 2100) {
                                    duration = String(yearNum - 2000);
                                } else {
                                    duration = year;
                                }
                            }

                            this.habits[habitIndex].medicalHistoryDataId = item.medicalHistoryDataId;
                            this.habits[habitIndex].status = item.meddSelectedOption || "";
                            this.habits[habitIndex].duration = duration;
                            this.habits[habitIndex].notes = item.meddNotes || "";
                            this.habits[habitIndex].isReadOnly = true;
                            this.habits[habitIndex].filledAt = fillTimestamp++; // ✅ ADDED
                        }
                    });
                    
                    logger.info("[PersonalHistoryStore] Loaded patient data:", {
                        patientId: this.patientId,
                        readOnlyHabits: this.habits.filter(h => h.isReadOnly).length
                    });
                }
            }
            this.isLoading = false;
        });
    }

    loadRecordForEditing(record: SavedPersonalHistory) {
        logger.warn("[PersonalHistoryStore] Editing is not supported for Personal History");
    }

    // ✅ UPDATED: Track filledAt
    updateHabitStatus(index: number, status: string) {
        const habit = this.habits[index];
        
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        const wasEmpty = this.isHabitEmpty(habit);
        this.habits[index].status = status;
        const isNowEmpty = this.isHabitEmpty(habit);
        
        // ✅ ADDED: Track when filled
        if (wasEmpty && !isNowEmpty && !habit.filledAt) {
            habit.filledAt = Date.now();
            logger.debug("[PersonalHistoryStore] Marked habit as filled:", habit.habit);
        }
        
        // ✅ ADDED: Clear when emptied
        if (!wasEmpty && isNowEmpty) {
            habit.filledAt = undefined;
            this.habits[index].duration = "";
            this.habits[index].notes = "";
        }
        
        if (habit.type !== "freetext" && this.isNegativeStatus(status)) {
            this.habits[index].duration = "";
            this.habits[index].notes = "";
        }
    }

    updateHabitDuration(index: number, value: string) {
        const habit = this.habits[index];
        
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        this.habits[index].duration = value;
    }

    updateHabitNotes(index: number, value: string) {
        const habit = this.habits[index];
        
        if (habit.isReadOnly) {
            logger.warn("[PersonalHistoryStore] Cannot edit read-only habit:", habit.habit);
            return;
        }
        
        this.habits[index].notes = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    async savePersonalHistory() {
        this.isSaving = true;

        try {
            const newActiveHabits = this.habits.filter(h => {
                if (h.isReadOnly) return false;
                
                if (h.type === "freetext") {
                    return h.status.trim() !== "";
                }
                
                return !this.isNegativeStatus(h.status);
            });

            if (newActiveHabits.length === 0 && this.hasPersonalHistory !== false) {
                logger.warn("[PersonalHistoryStore] No new habits to save");
                runInAction(() => {
                    this.loadError = "Please add at least one new habit or mark 'No Personal History'";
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
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: h.medicalHistoryMasterId,
                    category: "PERSONALHISTORY",
                    name: h.habit,
                    meddSelectedOption: h.status,
                    meddSince: h.duration || "",
                    meddIsRisk: false,
                    meddNotes: h.notes || "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                };
            });

            if (this.noPersonalHistoryEntry && this.hasPersonalHistory === false) {
                backendPayload.push({
                    medicalHistoryDataId: 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    pregnancyNumber: 0,
                    medicalHistoryMasterId: this.noPersonalHistoryEntry.medicalHistoryMasterId,
                    category: "PERSONALHISTORY",
                    name: "No Personal History",
                    meddSelectedOption: "Yes",
                    meddSince: "",
                    meddIsRisk: false,
                    meddNotes: "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                });
            }

            const result = await PersonalHistoryService.save(backendPayload);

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
            
            // ✅ UPDATED: Preserve filledAt when marking as readonly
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
                                this.habits[habitIndex].isReadOnly = true;
                                // ✅ filledAt is preserved automatically
                            }
                        }
                    });
                });
                
                logger.info("[PersonalHistoryStore] Marked", newActiveHabits.length, "habits as read-only");
            }
            
            // ✅ UPDATED: Clear filledAt when resetting
            runInAction(() => {
                this.habits.forEach(habit => {
                    if (!habit.isReadOnly) {
                        habit.status = habit.defaultOption;
                        habit.duration = "";
                        habit.notes = "";
                        habit.medicalHistoryDataId = undefined;
                        habit.filledAt = undefined; // ✅ ADDED
                    }
                });
                
                this.newHabitName = "";
                this.duplicateError = "";
                this.editingRecordId = null;
                this.hasPersonalHistory = null;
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
            this.habits.forEach(habit => {
                if (!habit.isReadOnly) {
                    habit.status = habit.defaultOption;
                    habit.duration = "";
                    habit.notes = "";
                    habit.medicalHistoryDataId = undefined;
                    habit.filledAt = undefined; // ✅ ADDED
                }
            });
            
            this.newHabitName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
            this.hasPersonalHistory = null;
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
                type: "singleselect",
                options: ["No", "Yes"],
                defaultOption: "No",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: 999,
                isReadOnly: false,
                filledAt: undefined // ✅ ADDED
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
            .filter(h => !h.isReadOnly)
            .map(item => {
                if (item.type === "freetext") {
                    return `- ${item.habit}: (free text)`;
                } else if (item.options.length > 0) {
                    return `- ${item.habit}: ${item.options.join(" or ")}`;
                } else {
                    return `- ${item.habit}: "Yes" or "No"`;
                }
            })
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their personal habits and lifestyle. Extract the relevant habits from their speech.

Available habits:
${habitsDescription}

For each habit mentioned, extract:
- habit: The habit name (must match one from the list above)
- status: The value based on the habit type
- duration: Duration or frequency (e.g., "5 years", "daily", "occasionally")
- notes: Any additional notes mentioned

Return ONLY a valid JSON object with this structure:
{
    "habits": {
        "<habit_name>": {
            "status": "<value>",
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
                
                if (habit.isReadOnly) {
                    logger.warn(`[PersonalHistoryStore] Skipping read-only habit: ${habitName}`);
                    continue;
                }

                const hab = habitData as JsonObject;

                if (hab.status && typeof hab.status === 'string') {
                    habit.status = hab.status;
                    
                    // ✅ ADDED: Track filledAt from transcription
                    if (!this.isHabitEmpty(habit) && !habit.filledAt) {
                        habit.filledAt = Date.now();
                    }
                }

                if (hab.duration && typeof hab.duration === 'string') {
                    habit.duration = hab.duration;
                }
                
                if (hab.notes && typeof hab.notes === 'string') {
                    habit.notes = hab.notes;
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
        
        logger.info("[PersonalHistoryStore] Mounting for patient:", patientId);
        
        await this.loadMasterData();
        await this.checkForExistingData();
    }

    unmount() {
        logger.info("[PersonalHistoryStore] Unmounting");
    }
}