import { makeObservable, observable, computed } from "mobx";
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
    items: string[];
    color: string;
}

export class OverviewStore {
    // Data from each section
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
        });
    }

    // ============ HELPER: Get Most Recent Update Date ============
    private getMostRecentDate(records: Array<{ date: Date }>): Date | null {
        if (records.length === 0) return null;
        
        const dates = records.map(r => r.date.getTime());
        const mostRecentTime = Math.max(...dates);
        return new Date(mostRecentTime);
    }

    // ============ COMPUTED SUMMARIES ============
    get pastHistorySummary(): OverviewSectionData {
        const latestRecord = this.pastHistoryRecords[0];
        
        if (!latestRecord) {
            return {
                title: "Past History",
                icon: "clock",
                count: 0,
                lastUpdated: null,
                hasRisk: false,
                items: [],
                color: "yellow"
            };
        }

        const activeDiseases = latestRecord.diseases.filter(
            d => d.selectedOption !== "" && d.selectedOption !== "No"
        );
        const hasRisk = activeDiseases.some(d => d.isRisk === "Yes");
        const items = activeDiseases.map(d => d.disease);

        return {
            title: "Past History",
            icon: "clock",
            count: activeDiseases.length,
            lastUpdated: this.getMostRecentDate(this.pastHistoryRecords),
            hasRisk,
            items,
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
                items: [],
                color: "blue"
            };
        }

        const activeSurgeries = latestRecord.surgeries.filter(
            s => s.selectedOption !== "" && s.selectedOption !== "No"
        );
        const hasRisk = activeSurgeries.some(s => s.isRisk === "Yes");
        const items = activeSurgeries.map(s => s.surgery);

        return {
            title: "Surgical History",
            icon: "scissors",
            count: activeSurgeries.length,
            lastUpdated: this.getMostRecentDate(this.surgicalHistoryRecords),
            hasRisk,
            items,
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
                items: [],
                color: "purple"
            };
        }

        const activeConditions = latestRecord.conditions.filter(
            c => c.selectedOption !== "" && c.selectedOption !== "No"
        );
        const hasRisk = activeConditions.some(c => c.isRisk === "Yes");
        const items = activeConditions.map(c => c.condition);

        return {
            title: "Family History",
            icon: "family",
            count: activeConditions.length,
            lastUpdated: this.getMostRecentDate(this.familyHistoryRecords),
            hasRisk,
            items,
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
                items: [],
                color: "pink"
            };
        }

        const activeHabits = latestRecord.habits.filter(h => h.status === "Yes");
        const items = activeHabits.map(h => h.habit);

        return {
            title: "Personal History",
            icon: "person",
            count: activeHabits.length,
            lastUpdated: this.getMostRecentDate(this.personalHistoryRecords),
            hasRisk: false,
            items,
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
                items: [],
                color: "teal"
            };
        }

        const items = this.currentMedications.map(m => m.medicineName);

        return {
            title: "Current Medications",
            icon: "pill",
            count: this.currentMedications.length,
            lastUpdated: null,
            hasRisk: false,
            items,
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
                items: [],
                color: "red"
            };
        }

        const activeAllergies = latestRecord.allergies.filter(a => a.status === "Yes");
        const hasRisk = activeAllergies.some(a => a.isRisk === "Yes");
        const items = activeAllergies.map(a => a.allergen);

        return {
            title: "Drug Allergies",
            icon: "alert",
            count: activeAllergies.length,
            lastUpdated: this.getMostRecentDate(this.allergiesRecords),
            hasRisk: true,
            items,
            color: "red"
        };
    }

    // ============ LOAD DATA ============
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
                this.pastHistoryRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date)
                }));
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
                this.surgicalHistoryRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date)
                }));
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
                this.familyHistoryRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date)
                }));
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
                this.personalHistoryRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date)
                }));
            }
        } catch (error) {
            console.error("Failed to load personal history:", error);
        }
    }

    async loadCurrentMedications(patientId: string) {
        try {
            const { CurrentMedicationService } = await import("../current-medications/services");
            const result = await CurrentMedicationService.getAll(patientId);
            
            if (result.isData()) {
                this.currentMedications = result.getData();
            }
        } catch (error) {
            console.error("Failed to load current medications:", error);
        }
    }

    loadAllergies() {
        try {
            const stored = localStorage.getItem('drugAllergiesRecords');
            if (stored) {
                const records = JSON.parse(stored);
                this.allergiesRecords = records.map((r: any) => ({
                    ...r,
                    date: new Date(r.date)
                }));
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