import { makeObservable, observable, computed, runInAction, action } from "mobx";
import { logger } from '@/core/utils/logger';

// ✅ Try overview endpoint first
import { OverviewService, type OverviewResponse } from './services/overview-service';

// ✅ Fallback to individual services
import { PastHistoryService } from "../past-history_old/services/past-history-service";
import { SurgicalHistoryService } from "../surgical-history/services/surgical-history-service";
import { FamilyHistoryService } from "../family-history/services/family-history-service";
import { PersonalHistoryService } from "../personal-history/services/personal-history-service";
import { DrugAllergiesService } from "../drug-allergies/services/drug-allergies-service";

export interface OverviewSectionData {
    title: string;
    icon: string;
    count: number;
    lastUpdated: Date | null;
    hasRisk: boolean;
    displayText: string;
    color: string;
}

interface OverviewItem {
    medicalHistoryDataId: number;
    medicalHistoryMasterId: number;
    name: string;
    category: string;
    meddSelectedOption: string;
    meddSince: string;
    meddIsRisk: boolean;
    meddNotes: string;
    meddPlanOfManagement: string;
    meddComments: string;
    createdAt?: string;
    updatedAt?: string;
}

export class OverviewStore {
    // ✅ Store data from either source
    overviewData: OverviewResponse | null = null;
    
    // ✅ Fallback data storage
    pastHistoryData: OverviewItem[] = [];
    surgicalHistoryData: OverviewItem[] = [];
    familyHistoryData: OverviewItem[] = [];
    personalHistoryData: OverviewItem[] = [];
    allergyData: OverviewItem[] = [];
    currentMedicationNames: string[] = [];
    
    patientId: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    usedFallback: boolean = false; // Track which method was used

    constructor() {
        makeObservable(this, {
            overviewData: observable,
            pastHistoryData: observable,
            surgicalHistoryData: observable,
            familyHistoryData: observable,
            personalHistoryData: observable,
            allergyData: observable,
            currentMedicationNames: observable,
            isLoading: observable,
            loadError: observable,
            usedFallback: observable,
            pastHistorySummary: computed,
            surgicalHistorySummary: computed,
            familyHistorySummary: computed,
            personalHistorySummary: computed,
            medicationsSummary: computed,
            allergiesSummary: computed,
            lastVisitDate: computed,
            loadAllData: action,
        });
    }

    get lastVisitDate(): Date | null {
        const allDates: Date[] = [];

        if (this.usedFallback) {
            // ✅ Fallback mode - extract from individual arrays
            const addDates = (items: OverviewItem[]) => {
                items.forEach(item => {
                    if (item.updatedAt) allDates.push(new Date(item.updatedAt));
                    else if (item.createdAt) allDates.push(new Date(item.createdAt));
                });
            };

            addDates(this.pastHistoryData);
            addDates(this.surgicalHistoryData);
            addDates(this.familyHistoryData);
            addDates(this.personalHistoryData);
            addDates(this.allergyData);
        } else if (this.overviewData) {
            // ✅ Overview mode - extract from overview response
            const addDates = (items: OverviewItem[]) => {
                items.forEach(item => {
                    if (item.updatedAt) allDates.push(new Date(item.updatedAt));
                    else if (item.createdAt) allDates.push(new Date(item.createdAt));
                });
            };

            addDates(this.overviewData.pastHistory.items);
            addDates(this.overviewData.surgicalHistory.items);
            addDates(this.overviewData.familyHistory.items);
            addDates(this.overviewData.personalHistory.items);
            addDates(this.overviewData.drugAllergies.items);
        }

        if (allDates.length === 0) return null;
        const mostRecentTime = Math.max(...allDates.map(d => d.getTime()));
        return new Date(mostRecentTime);
    }

    get pastHistorySummary(): OverviewSectionData {
        let count = 0;
        let hasRisk = false;
        let displayText = "No records";
        let lastUpdated: Date | null = null;
        let items: OverviewItem[] = [];

        if (this.usedFallback) {
            items = this.pastHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk);
        } else if (this.overviewData) {
            const data = this.overviewData.pastHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const option = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                const text = option.toLowerCase() === "yes" ? item.name : `${item.name} (${option})`;
                return `${riskIcon}${text}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated) {
                const dates = items
                    .map(item => item.updatedAt || item.createdAt)
                    .filter(Boolean)
                    .map(d => new Date(d!));
                lastUpdated = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null;
            }
        }

        return {
            title: "Past History",
            icon: "clock",
            count,
            lastUpdated,
            hasRisk,
            displayText,
            color: "yellow"
        };
    }

    get surgicalHistorySummary(): OverviewSectionData {
        let count = 0;
        let hasRisk = false;
        let displayText = "No records";
        let lastUpdated: Date | null = null;
        let items: OverviewItem[] = [];

        if (this.usedFallback) {
            items = this.surgicalHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk);
        } else if (this.overviewData) {
            const data = this.overviewData.surgicalHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const option = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                const text = option.toLowerCase() === "yes" ? item.name : `${item.name} (${option})`;
                return `${riskIcon}${text}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated) {
                const dates = items
                    .map(item => item.updatedAt || item.createdAt)
                    .filter(Boolean)
                    .map(d => new Date(d!));
                lastUpdated = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null;
            }
        }

        return {
            title: "Surgical History",
            icon: "scissors",
            count,
            lastUpdated,
            hasRisk,
            displayText,
            color: "blue"
        };
    }

    get familyHistorySummary(): OverviewSectionData {
        let count = 0;
        let hasRisk = false;
        let displayText = "No records";
        let lastUpdated: Date | null = null;
        let items: OverviewItem[] = [];

        if (this.usedFallback) {
            items = this.familyHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk);
        } else if (this.overviewData) {
            const data = this.overviewData.familyHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const members = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                return `${riskIcon}${item.name} (${members})`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated) {
                const dates = items
                    .map(item => item.updatedAt || item.createdAt)
                    .filter(Boolean)
                    .map(d => new Date(d!));
                lastUpdated = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null;
            }
        }

        return {
            title: "Family History",
            icon: "family",
            count,
            lastUpdated,
            hasRisk,
            displayText,
            color: "purple"
        };
    }

    get personalHistorySummary(): OverviewSectionData {
        let count = 0;
        let displayText = "No records";
        let lastUpdated: Date | null = null;
        let items: OverviewItem[] = [];

        if (this.usedFallback) {
            items = this.personalHistoryData;
            count = items.length;
        } else if (this.overviewData) {
            const data = this.overviewData.personalHistory;
            count = data.count;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            displayText = items.map(item => item.name).join(", ");

            if (!lastUpdated) {
                const dates = items
                    .map(item => item.updatedAt || item.createdAt)
                    .filter(Boolean)
                    .map(d => new Date(d!));
                lastUpdated = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null;
            }
        }

        return {
            title: "Personal History",
            icon: "person",
            count,
            lastUpdated,
            hasRisk: false,
            displayText,
            color: "pink"
        };
    }

    get medicationsSummary(): OverviewSectionData {
        let count = 0;
        let displayText = "No records";
        let items: string[] = [];

        if (this.usedFallback) {
            items = this.currentMedicationNames;
            count = items.length;
        } else if (this.overviewData) {
            const data = this.overviewData.currentMedications;
            count = data.count;
            items = data.items;
        }

        if (count > 0) {
            displayText = items.join(", ");
        }

        return {
            title: "Current Medications",
            icon: "pill",
            count,
            lastUpdated: null,
            hasRisk: false,
            displayText,
            color: "teal"
        };
    }

    get allergiesSummary(): OverviewSectionData {
        let count = 0;
        let hasRisk = false;
        let displayText = "No records";
        let lastUpdated: Date | null = null;
        let items: OverviewItem[] = [];

        if (this.usedFallback) {
            items = this.allergyData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk);
        } else if (this.overviewData) {
            const data = this.overviewData.drugAllergies;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                return `${riskIcon}${item.name}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated) {
                const dates = items
                    .map(item => item.updatedAt || item.createdAt)
                    .filter(Boolean)
                    .map(d => new Date(d!));
                lastUpdated = dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null;
            }
        }

        return {
            title: "Drug Allergies",
            icon: "alert",
            count,
            lastUpdated,
            hasRisk,
            displayText,
            color: "red"
        };
    }

    // ✅ Get items for modals
    getPastHistoryItems() {
        const items = this.usedFallback ? this.pastHistoryData : (this.overviewData?.pastHistory.items || []);
        return items.map(item => ({
            name: item.name,
            option: item.meddSelectedOption || "",
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false,
            pom: item.meddPlanOfManagement || ""
        }));
    }

    getSurgicalHistoryItems() {
        const items = this.usedFallback ? this.surgicalHistoryData : (this.overviewData?.surgicalHistory.items || []);
        return items.map(item => ({
            name: item.name,
            option: item.meddSelectedOption || "",
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false,
            pom: item.meddPlanOfManagement || ""
        }));
    }

    getFamilyHistoryItems() {
        const items = this.usedFallback ? this.familyHistoryData : (this.overviewData?.familyHistory.items || []);
        return items.map(item => ({
            name: item.name,
            option: item.meddSelectedOption || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false
        }));
    }

    getPersonalHistoryItems() {
        const items = this.usedFallback ? this.personalHistoryData : (this.overviewData?.personalHistory.items || []);
        return items.map(item => ({
            name: item.name,
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: false
        }));
    }

    getMedicationItems() {
        const items = this.usedFallback ? this.currentMedicationNames : (this.overviewData?.currentMedications.items || []);
        return items.map(name => ({
            name,
            dose: "",
            timing: "",
            frequency: "",
            duration: "",
            hasRisk: false
        }));
    }

    getAllergyItems() {
        const items = this.usedFallback ? this.allergyData : (this.overviewData?.drugAllergies.items || []);
        return items.map(item => ({
            name: item.name,
            notes: item.meddNotes || "",
            pom: item.meddPlanOfManagement || "",
            hasRisk: item.meddIsRisk || false
        }));
    }

    // ✅ HYBRID: Try overview first, fallback to individual calls
    async loadAllData() {
        if (!this.patientId) {
            logger.warn("[OverviewStore] Cannot load data: invalid patientId");
            return;
        }

        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
            this.usedFallback = false;
        });

        // ✅ Try overview endpoint first
        try {
            logger.info("[OverviewStore] Attempting to load via overview endpoint...");
            const result = await OverviewService.getOverview(this.patientId);

            if (result.isData()) {
                runInAction(() => {
                    this.overviewData = result.getData();
                    this.loadError = null;
                    this.usedFallback = false;
                    this.isLoading = false;
                });
                
                logger.info("[OverviewStore] ✅ Loaded via overview endpoint successfully");
                return;
            }
        } catch (error) {
            logger.warn("[OverviewStore] Overview endpoint failed, falling back to individual services...", error);
        }

        // ✅ Fallback to individual service calls
        try {
            logger.info("[OverviewStore] Loading via individual services (fallback mode)...");
            
            await Promise.all([
                this.loadPastHistory(),
                this.loadSurgicalHistory(),
                this.loadFamilyHistory(),
                this.loadPersonalHistory(),
                this.loadCurrentMedications(),
                this.loadAllergies()
            ]);

            runInAction(() => {
                this.usedFallback = true;
                this.loadError = null;
                this.isLoading = false;
            });
            
            logger.info("[OverviewStore] ✅ Loaded via fallback services successfully");
        } catch (error) {
            logger.error("[OverviewStore] Both methods failed:", error);
            runInAction(() => {
                this.loadError = "Failed to load medical history data";
                this.isLoading = false;
            });
        }
    }

    // ✅ Individual service loaders (fallback)
    private async loadPastHistory() {
        try {
            const result = await PastHistoryService.getPatientData(this.patientId, 1, 'ANC', 'PASTHISTORY');
            if (result.isData()) {
                const data = result.getData();
                runInAction(() => {
                    this.pastHistoryData = data
                        .filter(item => {
                            const option = item.meddSelectedOption?.toLowerCase();
                            return option && option !== "" && option !== "no";
                        })
                        .map(item => ({
                            ...item,
                            name: item.meddSelectedOption || "Unknown" // Fallback needs name
                        }));
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load past history:", error);
        }
    }

    private async loadSurgicalHistory() {
        try {
            const result = await SurgicalHistoryService.getPatientData(this.patientId, 1, 'ANC', 'SURGICALHISTORY');
            if (result.isData()) {
                const data = result.getData();
                runInAction(() => {
                    this.surgicalHistoryData = data
                        .filter(item => {
                            const option = item.meddSelectedOption?.toLowerCase();
                            return option && option !== "" && option !== "no";
                        })
                        .map(item => ({
                            ...item,
                            name: item.meddSelectedOption || "Unknown"
                        }));
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load surgical history:", error);
        }
    }

    private async loadFamilyHistory() {
        try {
            const result = await FamilyHistoryService.getPatientData(this.patientId, 1, 'ANC', 'FAMILYHISTORY');
            if (result.isData()) {
                const data = result.getData();
                runInAction(() => {
                    this.familyHistoryData = data
                        .filter(item => {
                            const option = item.meddSelectedOption?.toLowerCase();
                            return option && option !== "" && option !== "no";
                        })
                        .map(item => ({
                            ...item,
                            name: item.meddSelectedOption || "Unknown"
                        }));
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load family history:", error);
        }
    }

    private async loadPersonalHistory() {
        try {
            const result = await PersonalHistoryService.getPatientData(this.patientId, 1, 'ANC', 'PERSONALHISTORY');
            if (result.isData()) {
                const data = result.getData();
                runInAction(() => {
                    this.personalHistoryData = data
                        .filter(item => item.meddSelectedOption?.toLowerCase() === "yes")
                        .map(item => ({
                            ...item,
                            name: item.meddSelectedOption || "Unknown"
                        }));
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load personal history:", error);
        }
    }

    private async loadCurrentMedications() {
        try {
            const { CurrentMedicationService } = await import("../current-medications/services");
            const result = await CurrentMedicationService.getAll(this.patientId);
            if (result.isData()) {
                runInAction(() => {
                    this.currentMedicationNames = result.getData().map(m => m.medicineName);
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load current medications:", error);
        }
    }

    private async loadAllergies() {
        try {
            const result = await DrugAllergiesService.getPatientData(this.patientId, 1, 'ANC', 'DRUGALLERGIES');
            if (result.isData()) {
                const data = result.getData();
                runInAction(() => {
                    this.allergyData = data
                        .filter(item => item.meddSelectedOption?.toLowerCase() === "yes")
                        .map(item => ({
                            ...item,
                            name: item.meddSelectedOption || "Unknown"
                        }));
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load allergies:", error);
        }
    }

    async mount(patientId: string) {
        this.patientId = patientId;
        await this.loadAllData();
    }
}