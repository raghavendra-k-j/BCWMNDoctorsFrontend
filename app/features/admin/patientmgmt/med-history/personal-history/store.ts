import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import { PersonalHistoryService, type MedicalHistoryMasterItem } from './services/personal-history-service';

export interface HabitEntry {
    medicalHistoryMasterId: number;
    habit: string;
    type: "yesno";
    status: "No" | "Yes";
    duration: string;
    notes: string;
    displayOrder: number;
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
    
    // ✅ NEW: Track if we're editing an existing record
    editingRecordId: string | null = null;
    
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
            editingRecordId: observable, // ✅ NEW
            updateHabitStatus: action,
            updateHabitDuration: action,
            updateHabitNotes: action,
            setActiveTab: action,
            savePersonalHistory: action,
            loadSavedRecords: action,
            setNewHabitName: action,
            addCustomHabit: action,
            clearAllRecords: action,
            clearForm: action,
            loadRecordForEditing: action, // ✅ NEW
        });
    }

    async loadMasterData() {
        this.isLoading = true;
        this.loadError = null;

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

        this.habits = sortedData.map(item => ({
            medicalHistoryMasterId: item.medicalHistoryMasterId,
            habit: item.name,
            type: "yesno",
            status: "No",
            duration: "",
            notes: "",
            displayOrder: item.displayOrder
        }));

        logger.debug("[PersonalHistoryStore] Initialized habits from API:", this.habits);
    }

    // ✅ NEW: Load a saved record into the form for editing
    loadRecordForEditing(record: SavedPersonalHistory) {
        this.editingRecordId = record.id;
        
        // ✅ Reset all habits to default first
        this.habits.forEach(habit => {
            habit.status = "No";
            habit.duration = "";
            habit.notes = "";
        });

        // ✅ Load the saved values
        record.habits.forEach(savedHabit => {
            const habitIndex = this.habits.findIndex(
                h => h.habit === savedHabit.habit
            );
            
            if (habitIndex !== -1) {
                this.habits[habitIndex] = { ...savedHabit };
            } else {
                // ✅ This was a custom habit, add it back
                this.habits.push({ ...savedHabit });
            }
        });

        // ✅ Switch to ADD tab so user can see the form
        this.activeTab = "ADD";
        
        logger.debug("[PersonalHistoryStore] Loaded record for editing:", record.id);
    }

    updateHabitStatus(index: number, status: "No" | "Yes") {
        this.habits[index].status = status;
        
        if (status === "No") {
            this.habits[index].duration = "";
            this.habits[index].notes = "";
        }
    }

    updateHabitDuration(index: number, value: string) {
        this.habits[index].duration = value;
    }

    updateHabitNotes(index: number, value: string) {
        this.habits[index].notes = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    savePersonalHistory() {
        this.isSaving = true;

        try {
            const activeHabits = this.habits.filter(h => h.status === "Yes");

            const dataToSave = {
                hasPersonalHistory: activeHabits.length > 0,
                habits: activeHabits.map(h => ({ ...h })),
                noPersonalHistory: this.noPersonalHistoryEntry ? {
                    medicalHistoryMasterId: this.noPersonalHistoryEntry.medicalHistoryMasterId,
                    selectedOption: activeHabits.length > 0 ? "No" : "Yes"
                } : null
            };

            logger.debug("[PersonalHistoryStore] Saving personal history:", dataToSave);

            // ✅ Check if we're editing an existing record
            if (this.editingRecordId) {
                // ✅ UPDATE existing record
                const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                if (recordIndex !== -1) {
                    this.savedRecords[recordIndex] = {
                        id: this.editingRecordId,
                        date: this.savedRecords[recordIndex].date, // Keep original date
                        habits: activeHabits.map(h => ({ ...h })),
                    };
                    console.log("Successfully updated personal history record:", this.editingRecordId);
                }
                this.editingRecordId = null; // ✅ Clear editing state
            } else {
                // ✅ CREATE new record
                const newRecord: SavedPersonalHistory = {
                    id: Date.now().toString(),
                    date: new Date(),
                    habits: activeHabits.map(h => ({ ...h })),
                };
                this.savedRecords.unshift(newRecord);
                console.log("Successfully saved new personal history record:", newRecord);
            }

            this.resetForm();
            
            // ✅ Switch to LIST tab to show the updated/new record
            this.activeTab = "LIST";

            return true;
        } catch (error) {
            console.error("Failed to save personal history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    async resetForm() {
        await this.loadMasterData();
        this.newHabitName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    async clearForm() {
        await this.loadMasterData();
        this.newHabitName = "";
        this.duplicateError = "";
        this.editingRecordId = null; // ✅ Clear editing state
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('personalHistoryRecords');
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
                habit: this.newHabitName.trim(),
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: 999
            };
            this.habits.push(newHabit);
            this.newHabitName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    clearAllRecords() {
        this.savedRecords = [];
        localStorage.removeItem('personalHistoryRecords');
    }

    getTranscriptionPrompt(): string {
        const habitsDescription = this.habits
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

                const hab = habitData as JsonObject;
                const habit = this.habits[habitIndex];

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

    async mount() {
        this.loadSavedRecords();
        await this.loadMasterData();
    }

    unmount() {
        try {
            localStorage.setItem('personalHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}