import { makeObservable, observable, computed, runInAction, action } from "mobx";
import { logger } from '@/core/utils/logger';

// ✅ Import all services
import { PastHistoryService, type MedicalHistoryMasterItem as PastMasterItem, type MedicalHistoryDataItem as PastDataItem } from "../past-history_old/services/past-history-service";
import { SurgicalHistoryService, type MedicalHistoryMasterItem as SurgicalMasterItem, type MedicalHistoryDataItem as SurgicalDataItem } from "../surgical-history/services/surgical-history-service";
import { FamilyHistoryService, type MedicalHistoryMasterItem as FamilyMasterItem, type MedicalHistoryDataItem as FamilyDataItem } from "../family-history/services/family-history-service";
import { PersonalHistoryService, type MedicalHistoryMasterItem as PersonalMasterItem, type MedicalHistoryDataItem as PersonalDataItem } from "../personal-history/services/personal-history-service";
import { DrugAllergiesService, type MedicalHistoryMasterItem as AllergyMasterItem, type MedicalHistoryDataItem as AllergyDataItem } from "../drug-allergies/services/drug-allergies-service";
import type { CurrentMedication } from "../current-medications/model";

export interface OverviewSectionData {
    title: string;
    icon: string;
    count: number;
    lastUpdated: Date | null;
    hasRisk: boolean;
    displayText: string;
    color: string;
}

export class OverviewStore {
    // ✅ Store master data
    pastHistoryMasterData: PastMasterItem[] = [];
    surgicalHistoryMasterData: SurgicalMasterItem[] = [];
    familyHistoryMasterData: FamilyMasterItem[] = [];
    personalHistoryMasterData: PersonalMasterItem[] = [];
    allergyMasterData: AllergyMasterItem[] = [];
    
    // ✅ Store patient data
    pastHistoryData: PastDataItem[] = [];
    surgicalHistoryData: SurgicalDataItem[] = [];
    familyHistoryData: FamilyDataItem[] = [];
    personalHistoryData: PersonalDataItem[] = [];
    allergyData: AllergyDataItem[] = [];
    currentMedications: CurrentMedication[] = [];
    
    patientId: string = "";
    isLoading: boolean = false;
    
    // ✅ Visit parameters
    visitId: number = 1;
    pastHistoryVisitType: string = 'Past';
    surgicalHistoryVisitType: string = 'Surg';
    familyHistoryVisitType: string = 'Fam';
    personalHistoryVisitType: string = 'Pers';
    allergyVisitType: string = 'Drug';

    constructor() {
        makeObservable(this, {
            pastHistoryMasterData: observable,
            surgicalHistoryMasterData: observable,
            familyHistoryMasterData: observable,
            personalHistoryMasterData: observable,
            allergyMasterData: observable,
            pastHistoryData: observable,
            surgicalHistoryData: observable,
            familyHistoryData: observable,
            personalHistoryData: observable,
            allergyData: observable,
            currentMedications: observable,
            isLoading: observable,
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

        // ✅ Extract dates from patient data
        this.pastHistoryData.forEach(item => {
            if (item.updatedAt) allDates.push(new Date(item.updatedAt));
            else if (item.createdAt) allDates.push(new Date(item.createdAt));
        });
        
        this.surgicalHistoryData.forEach(item => {
            if (item.updatedAt) allDates.push(new Date(item.updatedAt));
            else if (item.createdAt) allDates.push(new Date(item.createdAt));
        });
        
        this.familyHistoryData.forEach(item => {
            if (item.updatedAt) allDates.push(new Date(item.updatedAt));
            else if (item.createdAt) allDates.push(new Date(item.createdAt));
        });
        
        this.personalHistoryData.forEach(item => {
            if (item.updatedAt) allDates.push(new Date(item.updatedAt));
            else if (item.createdAt) allDates.push(new Date(item.createdAt));
        });
        
        this.allergyData.forEach(item => {
            if (item.updatedAt) allDates.push(new Date(item.updatedAt));
            else if (item.createdAt) allDates.push(new Date(item.createdAt));
        });

        if (allDates.length === 0) return null;
        const mostRecentTime = Math.max(...allDates.map(d => d.getTime()));
        return new Date(mostRecentTime);
    }

    get pastHistorySummary(): OverviewSectionData {
        if (this.pastHistoryData.length === 0) {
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

        // ✅ Filter active diseases (not "No")
        const activeDiseases = this.pastHistoryData.filter(item => {
            const option = item.meddSelectedOption?.toLowerCase();
            return option && option !== "" && option !== "no";
        });

        const hasRisk = activeDiseases.some(item => item.meddIsRisk);

        // ✅ Map to display text
        const displayItems = activeDiseases.map(item => {
            // Find the disease name from master data
            const masterItem = this.pastHistoryMasterData.find(
                m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
            );
            
            const diseaseName = masterItem?.name || "Unknown";
            const option = item.meddSelectedOption || "";
            const riskIcon = item.meddIsRisk ? "⚠️ " : "";
            
            // If option is "Yes", just show disease name, otherwise show "Disease (Option)"
            const displayText = option.toLowerCase() === "yes" 
                ? diseaseName 
                : `${diseaseName} (${option})`;
            
            return `${riskIcon}${displayText}`;
        });

        const displayText = displayItems.join(", ");

        // ✅ Get last updated date
        const dates = activeDiseases
            .map(item => item.updatedAt || item.createdAt)
            .filter(Boolean)
            .map(d => new Date(d!));
        
        const lastUpdated = dates.length > 0 
            ? new Date(Math.max(...dates.map(d => d.getTime())))
            : null;

        return {
            title: "Past History",
            icon: "clock",
            count: activeDiseases.length,
            lastUpdated,
            hasRisk,
            displayText,
            color: "yellow"
        };
    }

    get surgicalHistorySummary(): OverviewSectionData {
        if (this.surgicalHistoryData.length === 0) {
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

        const activeSurgeries = this.surgicalHistoryData.filter(item => {
            const option = item.meddSelectedOption?.toLowerCase();
            return option && option !== "" && option !== "no";
        });

        const hasRisk = activeSurgeries.some(item => item.meddIsRisk);

        const displayItems = activeSurgeries.map(item => {
            const masterItem = this.surgicalHistoryMasterData.find(
                m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
            );
            
            const surgeryName = masterItem?.name || "Unknown";
            const option = item.meddSelectedOption || "";
            const riskIcon = item.meddIsRisk ? "⚠️ " : "";
            
            const displayText = option.toLowerCase() === "yes" 
                ? surgeryName 
                : `${surgeryName} (${option})`;
            
            return `${riskIcon}${displayText}`;
        });

        const displayText = displayItems.join(", ");

        const dates = activeSurgeries
            .map(item => item.updatedAt || item.createdAt)
            .filter(Boolean)
            .map(d => new Date(d!));
        
        const lastUpdated = dates.length > 0 
            ? new Date(Math.max(...dates.map(d => d.getTime())))
            : null;

        return {
            title: "Surgical History",
            icon: "scissors",
            count: activeSurgeries.length,
            lastUpdated,
            hasRisk,
            displayText,
            color: "blue"
        };
    }

    get familyHistorySummary(): OverviewSectionData {
        if (this.familyHistoryData.length === 0) {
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

        const activeConditions = this.familyHistoryData.filter(item => {
            const option = item.meddSelectedOption?.toLowerCase();
            return option && option !== "" && option !== "no";
        });

        const hasRisk = activeConditions.some(item => item.meddIsRisk);

        const displayItems = activeConditions.map(item => {
            const masterItem = this.familyHistoryMasterData.find(
                m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
            );
            
            const conditionName = masterItem?.name || "Unknown";
            const members = item.meddSelectedOption || "";
            const riskIcon = item.meddIsRisk ? "⚠️ " : "";
            
            return `${riskIcon}${conditionName} (${members})`;
        });

        const displayText = displayItems.join(", ");

        const dates = activeConditions
            .map(item => item.updatedAt || item.createdAt)
            .filter(Boolean)
            .map(d => new Date(d!));
        
        const lastUpdated = dates.length > 0 
            ? new Date(Math.max(...dates.map(d => d.getTime())))
            : null;

        return {
            title: "Family History",
            icon: "family",
            count: activeConditions.length,
            lastUpdated,
            hasRisk,
            displayText,
            color: "purple"
        };
    }

    get personalHistorySummary(): OverviewSectionData {
        if (this.personalHistoryData.length === 0) {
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

        const activeHabits = this.personalHistoryData.filter(item => {
            return item.meddSelectedOption?.toLowerCase() === "yes";
        });

        const displayItems = activeHabits.map(item => {
            const masterItem = this.personalHistoryMasterData.find(
                m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
            );
            
            return masterItem?.name || "Unknown";
        });

        const displayText = displayItems.join(", ");

        const dates = activeHabits
            .map(item => item.updatedAt || item.createdAt)
            .filter(Boolean)
            .map(d => new Date(d!));
        
        const lastUpdated = dates.length > 0 
            ? new Date(Math.max(...dates.map(d => d.getTime())))
            : null;

        return {
            title: "Personal History",
            icon: "person",
            count: activeHabits.length,
            lastUpdated,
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
        if (this.allergyData.length === 0) {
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

        const activeAllergies = this.allergyData.filter(item => {
            return item.meddSelectedOption?.toLowerCase() === "yes";
        });

        const hasRisk = activeAllergies.some(item => item.meddIsRisk);

        const displayItems = activeAllergies.map(item => {
            const masterItem = this.allergyMasterData.find(
                m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
            );
            
            const allergenName = masterItem?.name || "Unknown";
            const riskIcon = item.meddIsRisk ? "⚠️ " : "";
            
            return `${riskIcon}${allergenName}`;
        });

        const displayText = displayItems.join(", ");

        const dates = activeAllergies
            .map(item => item.updatedAt || item.createdAt)
            .filter(Boolean)
            .map(d => new Date(d!));
        
        const lastUpdated = dates.length > 0 
            ? new Date(Math.max(...dates.map(d => d.getTime())))
            : null;

        return {
            title: "Drug Allergies",
            icon: "alert",
            count: activeAllergies.length,
            lastUpdated,
            hasRisk: true,
            displayText,
            color: "red"
        };
    }

    // ✅ Load master data and patient data
    async loadPastHistory() {
        try {
            logger.info("[OverviewStore] Loading Past History...");
            
            // Load master data
            const masterResult = await PastHistoryService.getMasterData();
            if (masterResult.isData()) {
                runInAction(() => {
                    this.pastHistoryMasterData = masterResult.getData();
                });
            }

            // Load patient data
            const dataResult = await PastHistoryService.getPatientData(
                this.patientId,
                this.visitId,
                this.pastHistoryVisitType
            );
            
            if (dataResult.isData()) {
                runInAction(() => {
                    this.pastHistoryData = dataResult.getData();
                });
            }
            
            logger.info("[OverviewStore] Past History loaded:", {
                masterCount: this.pastHistoryMasterData.length,
                dataCount: this.pastHistoryData.length
            });
        } catch (error) {
            logger.error("[OverviewStore] Failed to load past history:", error);
        }
    }

    async loadSurgicalHistory() {
        try {
            logger.info("[OverviewStore] Loading Surgical History...");
            
            const masterResult = await SurgicalHistoryService.getMasterData();
            if (masterResult.isData()) {
                runInAction(() => {
                    this.surgicalHistoryMasterData = masterResult.getData();
                });
            }

            const dataResult = await SurgicalHistoryService.getPatientData(
                this.patientId,
                this.visitId,
                this.surgicalHistoryVisitType
            );
            
            if (dataResult.isData()) {
                runInAction(() => {
                    this.surgicalHistoryData = dataResult.getData();
                });
            }
            
            logger.info("[OverviewStore] Surgical History loaded:", {
                masterCount: this.surgicalHistoryMasterData.length,
                dataCount: this.surgicalHistoryData.length
            });
        } catch (error) {
            logger.error("[OverviewStore] Failed to load surgical history:", error);
        }
    }

    async loadFamilyHistory() {
        try {
            logger.info("[OverviewStore] Loading Family History...");
            
            const masterResult = await FamilyHistoryService.getMasterData();
            if (masterResult.isData()) {
                runInAction(() => {
                    this.familyHistoryMasterData = masterResult.getData();
                });
            }

            const dataResult = await FamilyHistoryService.getPatientData(
                this.patientId,
                this.visitId,
                this.familyHistoryVisitType
            );
            
            if (dataResult.isData()) {
                runInAction(() => {
                    this.familyHistoryData = dataResult.getData();
                });
            }
            
            logger.info("[OverviewStore] Family History loaded:", {
                masterCount: this.familyHistoryMasterData.length,
                dataCount: this.familyHistoryData.length
            });
        } catch (error) {
            logger.error("[OverviewStore] Failed to load family history:", error);
        }
    }

    async loadPersonalHistory() {
        try {
            logger.info("[OverviewStore] Loading Personal History...");
            
            const masterResult = await PersonalHistoryService.getMasterData();
            if (masterResult.isData()) {
                runInAction(() => {
                    this.personalHistoryMasterData = masterResult.getData();
                });
            }

            const dataResult = await PersonalHistoryService.getPatientData(
                this.patientId,
                this.visitId,
                this.personalHistoryVisitType
            );
            
            if (dataResult.isData()) {
                runInAction(() => {
                    this.personalHistoryData = dataResult.getData();
                });
            }
            
            logger.info("[OverviewStore] Personal History loaded:", {
                masterCount: this.personalHistoryMasterData.length,
                dataCount: this.personalHistoryData.length
            });
        } catch (error) {
            logger.error("[OverviewStore] Failed to load personal history:", error);
        }
    }

    async loadCurrentMedications(patientId: string) {
        try {
            logger.info("[OverviewStore] Loading Current Medications...");
            
            const { CurrentMedicationService } = await import("../current-medications/services");
            const result = await CurrentMedicationService.getAll(patientId);
            
            runInAction(() => {
                if (result.isData()) {
                    this.currentMedications = result.getData();
                } else {
                    this.currentMedications = [];
                }
            });
            
            logger.info("[OverviewStore] Current Medications loaded:", this.currentMedications.length);
        } catch (error) {
            logger.error("[OverviewStore] Failed to load current medications:", error);
            runInAction(() => {
                this.currentMedications = [];
            });
        }
    }

    async loadAllergies() {
        try {
            logger.info("[OverviewStore] Loading Drug Allergies...");
            
            const masterResult = await DrugAllergiesService.getMasterData();
            if (masterResult.isData()) {
                runInAction(() => {
                    this.allergyMasterData = masterResult.getData();
                });
            }

            const dataResult = await DrugAllergiesService.getPatientData(
                this.patientId,
                this.visitId,
                this.allergyVisitType
            );
            
            if (dataResult.isData()) {
                runInAction(() => {
                    this.allergyData = dataResult.getData();
                });
            }
            
            logger.info("[OverviewStore] Drug Allergies loaded:", {
                masterCount: this.allergyMasterData.length,
                dataCount: this.allergyData.length
            });
        } catch (error) {
            logger.error("[OverviewStore] Failed to load allergies:", error);
        }
    }

    async loadAllData() {
        logger.info("[OverviewStore] Loading all data for patient:", this.patientId);
        
        runInAction(() => {
            this.isLoading = true;
        });

        await Promise.all([
            this.loadPastHistory(),
            this.loadSurgicalHistory(),
            this.loadFamilyHistory(),
            this.loadPersonalHistory(),
            this.loadCurrentMedications(this.patientId),
            this.loadAllergies()
        ]);

        runInAction(() => {
            this.isLoading = false;
        });
        
        logger.info("[OverviewStore] All data loaded successfully");
    }

    async mount(patientId: string) {
        this.patientId = patientId;
        await this.loadAllData();
    }
}