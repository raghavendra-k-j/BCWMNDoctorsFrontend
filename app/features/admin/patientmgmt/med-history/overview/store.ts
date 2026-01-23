import { makeObservable, observable, computed, runInAction } from "mobx";
import type { SavedPastHistory } from "../past-history_old/store";
import type { SavedSurgicalHistory } from "../surgical-history/store";
import type { SavedFamilyHistory } from "../family-history/store";
import type { SavedPersonalHistory } from "../personal-history/store";
import type { SavedDrugAllergies } from "../drug-allergies/store";
import type { CurrentMedication } from "../current-medications/model";

export interface OverviewSectionData {
    title: string;
    icon: string;
    count: number;
    lastUpdated: Date | null;
    hasRisk: boolean;
    displayText: string; // HTML string with inline risk icons
    color: string;
}

export class OverviewStore {
    pastHistoryRecords: SavedPastHistory[] = [];
    surgicalHistoryRecords: SavedSurgicalHistory[] = [];
    familyHistoryRecords: SavedFamilyHistory[] = [];
    personalHistoryRecords: SavedPersonalHistory[] = [];
    currentMedications: CurrentMedication[] = [];
    allergiesRecords: SavedDrugAllergies[] = [];
    patientId: string = "";

    constructor() {
        makeObservable(this, {
            pastHistoryRecords: observable,
            surgicalHistoryRecords: observable,
            familyHistoryRecords: observable,
            personalHistoryRecords: observable,
            currentMedications: observable,
            allergiesRecords: observable,
            pastHistorySummary: computed,
            surgicalHistorySummary: computed,
            familyHistorySummary: computed,
            personalHistorySummary: computed,
            medicationsSummary: computed,
            allergiesSummary: computed,
            lastVisitDate: computed,
        });
    }

    private getMostRecentDate(records: Array<{ date: Date }>): Date | null {
        if (records.length === 0) return null;
        const dates = records.map(r => r.date.getTime());
        const mostRecentTime = Math.max(...dates);
        return new Date(mostRecentTime);
    }

    get lastVisitDate(): Date | null {
        const allDates: Date[] = [];

        if (this.pastHistoryRecords.length > 0) {
            allDates.push(...this.pastHistoryRecords.map(r => r.date));
        }
        if (this.surgicalHistoryRecords.length > 0) {
            allDates.push(...this.surgicalHistoryRecords.map(r => r.date));
        }
        if (this.familyHistoryRecords.length > 0) {
            allDates.push(...this.familyHistoryRecords.map(r => r.date));
        }
        if (this.personalHistoryRecords.length > 0) {
            allDates.push(...this.personalHistoryRecords.map(r => r.date));
        }
        if (this.allergiesRecords.length > 0) {
            allDates.push(...this.allergiesRecords.map(r => r.date));
        }

        if (allDates.length === 0) return null;
        const mostRecentTime = Math.max(...allDates.map(d => d.getTime()));
        return new Date(mostRecentTime);
    }

    get pastHistorySummary(): OverviewSectionData {
        const latestRecord = this.pastHistoryRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Past History",
                icon: "clock",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "yellow"
            };
        }

        const activeDiseases = latestRecord.diseases.filter(d => {
            if (d.selectedOption == null) return false;
            if (Array.isArray(d.selectedOption)) {
                return d.selectedOption.length > 0;
            }
            const value = String(d.selectedOption).toLowerCase();
            return value !== "" && value !== "no";
        });

        const hasRisk = activeDiseases.some(d => d.isRisk === "Yes");
        
        // ✅ Create display items with inline risk icons
        const displayItems = activeDiseases.map(d => {
            const option = Array.isArray(d.selectedOption) 
                ? d.selectedOption.join(", ") 
                : String(d.selectedOption ?? "");
            
            const riskIcon = d.isRisk === "Yes" ? "⚠️ " : "";
            const diseaseText = option.toLowerCase() === "yes" 
                ? d.disease 
                : `${d.disease} (${option})`;
            
            return `${riskIcon}${diseaseText}`;
        });

        const displayText = displayItems.join(", ");

        return {
            title: "Past History",
            icon: "clock",
            count: activeDiseases.length,
            lastUpdated: this.getMostRecentDate(this.pastHistoryRecords),
            hasRisk,
            displayText,
            color: "yellow"
        };
    }

    get surgicalHistorySummary(): OverviewSectionData {
        const latestRecord = this.surgicalHistoryRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Surgical History",
                icon: "scissors",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "blue"
            };
        }

        const activeSurgeries = latestRecord.surgeries.filter(s => {
            if (s.selectedOption == null) return false;
            if (Array.isArray(s.selectedOption)) {
                return s.selectedOption.length > 0;
            }
            const value = String(s.selectedOption).toLowerCase();
            return value !== "" && value !== "no";
        });

        const hasRisk = activeSurgeries.some(s => s.risk === "Yes");
        
        // ✅ Create display items with inline risk icons
        const displayItems = activeSurgeries.map(s => {
            const option = Array.isArray(s.selectedOption) 
                ? s.selectedOption.join(", ") 
                : String(s.selectedOption ?? "");
            
            const riskIcon = s.risk === "Yes" ? "⚠️ " : "";
            const surgeryText = option.toLowerCase() === "yes" 
                ? s.surgery 
                : `${s.surgery} (${option})`;
            
            return `${riskIcon}${surgeryText}`;
        });

        const displayText = displayItems.join(", ");

        return {
            title: "Surgical History",
            icon: "scissors",
            count: activeSurgeries.length,
            lastUpdated: this.getMostRecentDate(this.surgicalHistoryRecords),
            hasRisk,
            displayText,
            color: "blue"
        };
    }

    get familyHistorySummary(): OverviewSectionData {
        const latestRecord = this.familyHistoryRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Family History",
                icon: "family",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "purple"
            };
        }

        const activeConditions = latestRecord.conditions.filter(c => {
            if (Array.isArray(c.selectedOption)) {
                return c.selectedOption.length > 0;
            }
            return c.selectedOption !== "" && c.selectedOption !== "No";
        });

        const hasRisk = activeConditions.some(c => c.isRisk === "Yes");
        
        // ✅ Create display items with inline risk icons
        const displayItems = activeConditions.map(c => {
            const members = Array.isArray(c.selectedOption) 
                ? c.selectedOption.join(", ") 
                : c.selectedOption;
            
            const riskIcon = c.isRisk === "Yes" ? "⚠️ " : "";
            
            return `${riskIcon}${c.condition} (${members})`;
        });

        const displayText = displayItems.join(", ");

        return {
            title: "Family History",
            icon: "family",
            count: activeConditions.length,
            lastUpdated: this.getMostRecentDate(this.familyHistoryRecords),
            hasRisk,
            displayText,
            color: "purple"
        };
    }

    get personalHistorySummary(): OverviewSectionData {
        const latestRecord = this.personalHistoryRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Personal History",
                icon: "person",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "pink"
            };
        }

        const activeHabits = latestRecord.habits.filter(h => h.status === "Yes");
        
        // ✅ Simple comma-separated (no risk for personal history)
        const displayText = activeHabits.map(h => h.habit).join(", ");

        return {
            title: "Personal History",
            icon: "person",
            count: activeHabits.length,
            lastUpdated: this.getMostRecentDate(this.personalHistoryRecords),
            hasRisk: false,
            displayText,
            color: "pink"
        };
    }

    get medicationsSummary(): OverviewSectionData {
        if (this.currentMedications.length === 0) {
            return {
                title: "Current Medications",
                icon: "pill",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "teal"
            };
        }

        const displayText = this.currentMedications.map(m => m.medicineName).join(", ");

        return {
            title: "Current Medications",
            icon: "pill",
            count: this.currentMedications.length,
            lastUpdated: null,
            hasRisk: false,
            displayText,
            color: "teal"
        };
    }

    get allergiesSummary(): OverviewSectionData {
        const latestRecord = this.allergiesRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Drug Allergies",
                icon: "alert",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                displayText: "No records",
                color: "red"
            };
        }

        const activeAllergies = latestRecord.allergies.filter(a => a.status === "Yes");
        const hasRisk = activeAllergies.some(a => a.isRisk === "Yes");
        
        // ✅ Create display items with inline risk icons
        const displayItems = activeAllergies.map(a => {
            const riskIcon = a.isRisk === "Yes" ? "⚠️ " : "";
            return `${riskIcon}${a.allergen}`;
        });

        const displayText = displayItems.join(", ");

        return {
            title: "Drug Allergies",
            icon: "alert",
            count: activeAllergies.length,
            lastUpdated: this.getMostRecentDate(this.allergiesRecords),
            hasRisk: true,
            displayText,
            color: "red"
        };
    }

    loadAllData() {
        this.loadPastHistory();
        this.loadSurgicalHistory();
        this.loadFamilyHistory();
        this.loadPersonalHistory();
        this.loadAllergies();
    }

    loadPastHistory() {
        try {
            const stored = localStorage.getItem('pastHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.pastHistoryRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load past history:", error);
        }
    }

    loadSurgicalHistory() {
        try {
            const stored = localStorage.getItem('surgicalHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.surgicalHistoryRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load surgical history:", error);
        }
    }

    loadFamilyHistory() {
        try {
            const stored = localStorage.getItem('familyHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.familyHistoryRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load family history:", error);
        }
    }

    loadPersonalHistory() {
        try {
            const stored = localStorage.getItem('personalHistoryRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.personalHistoryRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load personal history:", error);
        }
    }

    async loadCurrentMedications(patientId: string) {
        try {
            const { CurrentMedicationService } = await import("../current-medications/services");
            const result = await CurrentMedicationService.getAll(patientId);
            
            runInAction(() => {
                if (result.isData()) {
                    this.currentMedications = result.getData();
                } else {
                    this.currentMedications = [];
                }
            });
        } catch (error) {
            console.error("Failed to load current medications:", error);
            runInAction(() => {
                this.currentMedications = [];
            });
        }
    }

    loadAllergies() {
        try {
            const stored = localStorage.getItem('drugAllergiesRecords');
            if (stored) {
                const records = JSON.parse(stored);
                runInAction(() => {
                    this.allergiesRecords = records.map((r: any) => ({
                        ...r,
                        date: new Date(r.date)
                    }));
                });
            }
        } catch (error) {
            console.error("Failed to load allergies:", error);
        }
    }

    async mount(patientId: string) {
        this.patientId = patientId;
        this.loadAllData();
        await this.loadCurrentMedications(patientId);
    }
}