import { makeObservable, observable, action, runInAction } from "mobx";
import habitsData from "./habits.json";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';

export interface HabitEntry {
    habit: string;
    type: "yesno";
    status: "No" | "Yes";
    duration: string;
    notes: string;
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

    constructor() {
        makeObservable(this, {
            habits: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newHabitName: observable,
            duplicateError: observable,
            updateHabitStatus: action,
            updateHabitDuration: action,
            updateHabitNotes: action,
            setActiveTab: action,
            savePersonalHistory: action,
            loadSavedRecords: action,
            setNewHabitName: action,
            addCustomHabit: action,
            clearAllRecords: action,
        });
        this.initializeHabits();
    }

    initializeHabits() {
        const habitList = habitsData.habits;
        
        this.habits = habitList.map(item => ({
            habit: item.name,
            type: item.type as "yesno",
            status: "No",
            duration: "",
            notes: "",
        }));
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

            const newRecord: SavedPersonalHistory = {
                id: Date.now().toString(),
                date: new Date(),
                habits: activeHabits.map(h => ({ ...h })),
            };

            this.savedRecords.unshift(newRecord);

            console.log("Successfully saved personal history:", newRecord);

            this.resetForm();

            return true;
        } catch (error) {
            console.error("Failed to save personal history:", error);
            return false;
        } finally {
            this.isSaving = false;
        }
    }

    resetForm() {
        this.initializeHabits();
        this.newHabitName = "";
        this.duplicateError = "";
    }

    loadSavedRecords() {
        try {
            const stored = localStorage.getItem('personalHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                this.savedRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date),
                }));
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
                habit: this.newHabitName.trim(),
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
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

    //region Transcription Integration
    /**
     * Returns the AI prompt for voice transcription.
     * This describes the form's structure and expected data format.
     */
    getTranscriptionPrompt(): string {
        // Build habits description from data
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
}

Example: If user says "I'm a smoker for the past 10 years, about a pack a day":
{
    "habits": {
        "Smoking": {
            "status": "Yes",
            "duration": "10 years",
            "notes": "About a pack a day"
        }
    }
}

Another example: If user says "I drink alcohol occasionally on weekends":
{
    "habits": {
        "Alcohol": {
            "status": "Yes",
            "duration": "Occasionally",
            "notes": "Weekends only"
        }
    }
}

Only include habits that are mentioned. Use empty strings for missing optional fields.`;
    }

    /**
     * Handles transcribed data from the global transcriber.
     * @param data The JSON object containing transcribed data
     */
    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PersonalHistoryStore] Received transcription data:", data);
        
        const habits = data.habits as JsonObject | undefined;
        if (!habits || typeof habits !== 'object') {
            logger.warn("[PersonalHistoryStore] No habits found in transcription data");
            return;
        }

        runInAction(() => {
            // Process each habit from the transcription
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

                // Set the status
                if (hab.status === 'Yes' || hab.status === 'No') {
                    habit.status = hab.status;
                }

                // Set other fields only if habit status is Yes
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
    //endregion

    mount() {
        this.loadSavedRecords();
    }

    unmount() {
        try {
            localStorage.setItem('personalHistoryRecords', JSON.stringify(this.savedRecords));
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
        }
    }
}