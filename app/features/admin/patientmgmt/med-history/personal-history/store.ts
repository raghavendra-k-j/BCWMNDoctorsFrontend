import { makeObservable, observable, action } from "mobx";
import habitsData from "./habits.json";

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