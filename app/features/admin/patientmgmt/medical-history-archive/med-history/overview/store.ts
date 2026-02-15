import { makeObservable, observable, computed, runInAction, action } from "mobx";
import { logger } from '@/core/utils/logger';

// ✅ Try overview endpoint first
import { OverviewService, type OverviewResponse, type OverviewItem } from './services/overview-service';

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

// ✅ Fallback item type (when not using overview endpoint)
interface FallbackItem {
    medicalHistoryDataId?: number;
    medicalHistoryMasterId?: number;
    name?: string;
    category?: string;
    meddSelectedOption: string;
    meddSince?: string;
    meddIsRisk?: boolean;
    meddNotes?: string;
    meddPlanOfManagement?: string;
    meddComments?: string;
    createdAt?: string;
    updatedAt?: string;
}

// ✅ Detailed item for modals with all fields
interface DetailedHistoryItem {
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
    createdAt: string;
    updatedAt: string;
}

interface DetailedMedicationItem {
    currentMedicationId: number;
    medicineName: string;
    dose: string;
    timing: string;
    frequency: string;
    duration: string;
    createdAt: string;
    updatedAt: string;
}

export class OverviewStore {
    // ✅ Store data from either source
    overviewData: OverviewResponse | null = null;
    
    // ✅ Fallback data storage
    pastHistoryData: FallbackItem[] = [];
    surgicalHistoryData: FallbackItem[] = [];
    familyHistoryData: FallbackItem[] = [];
    personalHistoryData: FallbackItem[] = [];
    allergyData: FallbackItem[] = [];
    currentMedicationNames: string[] = [];
    
    // ✅ Detailed data cache for modals
    detailedPastHistory: DetailedHistoryItem[] = [];
    detailedSurgicalHistory: DetailedHistoryItem[] = [];
    detailedFamilyHistory: DetailedHistoryItem[] = [];
    detailedPersonalHistory: DetailedHistoryItem[] = [];
    detailedAllergies: DetailedHistoryItem[] = [];
    detailedMedications: DetailedMedicationItem[] = [];
    
    patientId: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;
    usedFallback: boolean = false;

    constructor() {
        makeObservable(this, {
            overviewData: observable,
            pastHistoryData: observable,
            surgicalHistoryData: observable,
            familyHistoryData: observable,
            personalHistoryData: observable,
            allergyData: observable,
            currentMedicationNames: observable,
            detailedPastHistory: observable,
            detailedSurgicalHistory: observable,
            detailedFamilyHistory: observable,
            detailedPersonalHistory: observable,
            detailedAllergies: observable,
            detailedMedications: observable,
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
            loadDetailedPastHistory: action,
            loadDetailedSurgicalHistory: action,
            loadDetailedFamilyHistory: action,
            loadDetailedPersonalHistory: action,
            loadDetailedAllergies: action,
            loadDetailedMedications: action,
        });
    }

    /**
     * ✅ Extract name from any item type
     */
    private getItemName(item: OverviewItem | FallbackItem): string {
        // Direct name field
        if (item.name && item.name.trim()) {
            return item.name;
        }
        
        // Try meddSelectedOption if it's not yes/no
        const option = item.meddSelectedOption?.trim();
        if (option && option.toLowerCase() !== 'yes' && option.toLowerCase() !== 'no' && option !== '') {
            return option;
        }
        
        return "Unknown";
    }

    get lastVisitDate(): Date | null {
        const allDates: Date[] = [];

        const addDates = (items: (OverviewItem | FallbackItem)[]) => {
            items.forEach(item => {
                if (item.updatedAt) allDates.push(new Date(item.updatedAt));
                else if (item.createdAt) allDates.push(new Date(item.createdAt));
            });
        };

        if (this.usedFallback) {
            addDates(this.pastHistoryData);
            addDates(this.surgicalHistoryData);
            addDates(this.familyHistoryData);
            addDates(this.personalHistoryData);
            addDates(this.allergyData);
        } else if (this.overviewData) {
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
        let items: (OverviewItem | FallbackItem)[] = [];

        if (this.usedFallback) {
            items = this.pastHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk === true);
        } else if (this.overviewData) {
            const data = this.overviewData.pastHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const name = this.getItemName(item);
                const option = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                
                let text = name;
                if (option && option.toLowerCase() !== "yes" && option.toLowerCase() !== name.toLowerCase()) {
                    text = `${name} (${option})`;
                }
                
                return `${riskIcon}${text}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated && items.length > 0) {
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
        let items: (OverviewItem | FallbackItem)[] = [];

        if (this.usedFallback) {
            items = this.surgicalHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk === true);
        } else if (this.overviewData) {
            const data = this.overviewData.surgicalHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const name = this.getItemName(item);
                const option = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                
                let text = name;
                if (option && option.toLowerCase() !== "yes" && option.toLowerCase() !== name.toLowerCase()) {
                    text = `${name} (${option})`;
                }
                
                return `${riskIcon}${text}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated && items.length > 0) {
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
        let items: (OverviewItem | FallbackItem)[] = [];

        if (this.usedFallback) {
            items = this.familyHistoryData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk === true);
        } else if (this.overviewData) {
            const data = this.overviewData.familyHistory;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const name = this.getItemName(item);
                const members = item.meddSelectedOption || "";
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                
                return `${riskIcon}${name}${members && members.toLowerCase() !== 'yes' ? ` (${members})` : ''}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated && items.length > 0) {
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
        let items: (OverviewItem | FallbackItem)[] = [];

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
            displayText = items.map(item => this.getItemName(item)).join(", ");

            if (!lastUpdated && items.length > 0) {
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
        let items: (OverviewItem | FallbackItem)[] = [];

        if (this.usedFallback) {
            items = this.allergyData;
            count = items.length;
            hasRisk = items.some(item => item.meddIsRisk === true);
        } else if (this.overviewData) {
            const data = this.overviewData.drugAllergies;
            count = data.count;
            hasRisk = data.isRisk;
            items = data.items;
            lastUpdated = data.lastUpdated ? new Date(data.lastUpdated) : null;
        }

        if (count > 0) {
            const displayItems = items.map(item => {
                const name = this.getItemName(item);
                const riskIcon = item.meddIsRisk ? "⚠️ " : "";
                return `${riskIcon}${name}`;
            });
            displayText = displayItems.join(", ");

            if (!lastUpdated && items.length > 0) {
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

    // ✅ Load detailed data for modals - these fetch full objects from individual services
    async loadDetailedPastHistory() {
        if (this.detailedPastHistory.length > 0) return; // Already loaded
        
        try {
            const result = await PastHistoryService.getPatientData(this.patientId, 1, 'ANC', 'PASTHISTORY');
            if (result.isData()) {
                runInAction(() => {
                    this.detailedPastHistory = result.getData() as DetailedHistoryItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed past history:", error);
        }
    }

    async loadDetailedSurgicalHistory() {
        if (this.detailedSurgicalHistory.length > 0) return;
        
        try {
            const result = await SurgicalHistoryService.getPatientData(this.patientId, 1, 'ANC', 'SURGICALHISTORY');
            if (result.isData()) {
                runInAction(() => {
                    this.detailedSurgicalHistory = result.getData() as DetailedHistoryItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed surgical history:", error);
        }
    }

    async loadDetailedFamilyHistory() {
        if (this.detailedFamilyHistory.length > 0) return;
        
        try {
            const result = await FamilyHistoryService.getPatientData(this.patientId, 1, 'ANC', 'FAMILYHISTORY');
            if (result.isData()) {
                runInAction(() => {
                    this.detailedFamilyHistory = result.getData() as DetailedHistoryItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed family history:", error);
        }
    }

    async loadDetailedPersonalHistory() {
        if (this.detailedPersonalHistory.length > 0) return;
        
        try {
            const result = await PersonalHistoryService.getPatientData(this.patientId, 1, 'ANC', 'PERSONALHISTORY');
            if (result.isData()) {
                runInAction(() => {
                    this.detailedPersonalHistory = result.getData() as DetailedHistoryItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed personal history:", error);
        }
    }

    async loadDetailedAllergies() {
        if (this.detailedAllergies.length > 0) return;
        
        try {
            const result = await DrugAllergiesService.getPatientData(this.patientId, 1, 'ANC', 'DRUGALLERGIES');
            if (result.isData()) {
                runInAction(() => {
                    this.detailedAllergies = result.getData() as DetailedHistoryItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed allergies:", error);
        }
    }

    async loadDetailedMedications() {
        if (this.detailedMedications.length > 0) return;
        
        try {
            const { CurrentMedicationService } = await import("../current-medications/services");
            const result = await CurrentMedicationService.getAll(this.patientId);
            if (result.isData()) {
                runInAction(() => {
                    this.detailedMedications = result.getData() as DetailedMedicationItem[];
                });
            }
        } catch (error) {
            logger.error("[OverviewStore] Failed to load detailed medications:", error);
        }
    }

    // ✅ Get items for modals - now returns detailed data
    getPastHistoryItems() {
        const items = this.detailedPastHistory.length > 0 ? this.detailedPastHistory : 
                     (this.usedFallback ? this.pastHistoryData : (this.overviewData?.pastHistory.items || []));
        
        return items.map(item => ({
            name: this.getItemName(item),
            option: item.meddSelectedOption || "",
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false,
            pom: item.meddPlanOfManagement || ""
        }));
    }

    getSurgicalHistoryItems() {
        const items = this.detailedSurgicalHistory.length > 0 ? this.detailedSurgicalHistory :
                     (this.usedFallback ? this.surgicalHistoryData : (this.overviewData?.surgicalHistory.items || []));
        
        return items.map(item => ({
            name: this.getItemName(item),
            option: item.meddSelectedOption || "",
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false,
            pom: item.meddPlanOfManagement || ""
        }));
    }

    getFamilyHistoryItems() {
        const items = this.detailedFamilyHistory.length > 0 ? this.detailedFamilyHistory :
                     (this.usedFallback ? this.familyHistoryData : (this.overviewData?.familyHistory.items || []));
        
        return items.map(item => ({
            name: this.getItemName(item),
            option: item.meddSelectedOption || "",
            notes: item.meddNotes || "",
            hasRisk: item.meddIsRisk || false
        }));
    }

    getPersonalHistoryItems() {
        const items = this.detailedPersonalHistory.length > 0 ? this.detailedPersonalHistory :
                     (this.usedFallback ? this.personalHistoryData : (this.overviewData?.personalHistory.items || []));
        
        return items.map(item => ({
            name: this.getItemName(item),
            since: item.meddSince || "",
            notes: item.meddNotes || "",
            hasRisk: false
        }));
    }

    getMedicationItems() {
        const items = this.detailedMedications.length > 0 ? this.detailedMedications : [];
        
        if (items.length > 0) {
            return items.map(item => ({
                name: item.medicineName,
                dose: item.dose || "",
                timing: item.timing || "",
                frequency: item.frequency || "",
                duration: item.duration || "",
                hasRisk: false
            }));
        }
        
        // Fallback to just names
        const names = this.usedFallback ? this.currentMedicationNames : (this.overviewData?.currentMedications.items || []);
        return names.map(name => ({
            name,
            dose: "",
            timing: "",
            frequency: "",
            duration: "",
            hasRisk: false
        }));
    }

    getAllergyItems() {
        const items = this.detailedAllergies.length > 0 ? this.detailedAllergies :
                     (this.usedFallback ? this.allergyData : (this.overviewData?.drugAllergies.items || []));
        
        return items.map(item => ({
            name: this.getItemName(item),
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
                const data = result.getData();
                
                runInAction(() => {
                    this.overviewData = data;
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

    // ✅ Individual service loaders (fallback) - simplified for overview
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
                            name: item.name || item.meddSelectedOption || "Unknown"
                        }));
                    // Also cache detailed data
                    this.detailedPastHistory = data as DetailedHistoryItem[];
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
                            name: item.name || item.meddSelectedOption || "Unknown"
                        }));
                    this.detailedSurgicalHistory = data as DetailedHistoryItem[];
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
                            name: item.name || item.meddSelectedOption || "Unknown"
                        }));
                    this.detailedFamilyHistory = data as DetailedHistoryItem[];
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
                            name: item.name || item.meddSelectedOption || "Unknown"
                        }));
                    this.detailedPersonalHistory = data as DetailedHistoryItem[];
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
                const data = result.getData();
                runInAction(() => {
                    this.currentMedicationNames = data.map(m => m.medicineName);
                    this.detailedMedications = data as DetailedMedicationItem[];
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
                            name: item.name || item.meddSelectedOption || "Unknown"
                        }));
                    this.detailedAllergies = data as DetailedHistoryItem[];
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