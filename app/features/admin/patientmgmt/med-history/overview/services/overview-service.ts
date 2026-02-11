import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { logger } from '@/core/utils/logger';

// ✅ Response structure from the backend
export interface OverviewResponse {
    pastHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    surgicalHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    familyHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    personalHistory: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    drugAllergies: {
        count: number;
        isRisk: boolean;
        lastUpdated: string | null;
        items: OverviewItem[];
    };
    currentMedications: {
        count: number;
        isRisk: boolean | null;
        lastUpdated: string | null;
        items: string[]; // Just medicine names
    };
}

export interface OverviewItem {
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

export class OverviewService {
    /**
     * ✅ Transform items - handles BOTH string[] and object[] from API
     * The backend sometimes returns just strings ["Diabetes", "Hypertension"]
     * and sometimes returns full objects with all properties
     */
    private static transformHistoryItems(items: any[], category: string, lastUpdated: string | null): OverviewItem[] {
        if (!Array.isArray(items)) {
            return [];
        }

        return items.map((item, index) => {
            // ✅ Case 1: Backend sent a string (e.g., "Penicillin", "Diabetes")
            if (typeof item === 'string') {
                return {
                    medicalHistoryDataId: index,
                    medicalHistoryMasterId: 0,
                    name: item,
                    category: category,
                    meddSelectedOption: 'yes',
                    meddSince: '',
                    meddIsRisk: category === 'DRUGALLERGIES' || category === 'PASTHISTORY', // Assume risk for these
                    meddNotes: '',
                    meddPlanOfManagement: '',
                    meddComments: '',
                    createdAt: lastUpdated || new Date().toISOString(),
                    updatedAt: lastUpdated || new Date().toISOString()
                };
            }
            
            // ✅ Case 2: Backend sent a full object
            if (typeof item === 'object' && item !== null) {
                // Extract name from various possible sources
                let name = item.name;
                
                if (!name || name.trim() === '') {
                    const option = item.meddSelectedOption?.trim();
                    if (option && option.toLowerCase() !== 'yes' && option.toLowerCase() !== 'no') {
                        name = option;
                    } else {
                        name = item.masterName || item.conditionName || 'Unknown';
                    }
                }

                return {
                    medicalHistoryDataId: item.medicalHistoryDataId || index,
                    medicalHistoryMasterId: item.medicalHistoryMasterId || 0,
                    name: name,
                    category: item.category || category,
                    meddSelectedOption: item.meddSelectedOption || 'yes',
                    meddSince: item.meddSince || '',
                    meddIsRisk: item.meddIsRisk || false,
                    meddNotes: item.meddNotes || '',
                    meddPlanOfManagement: item.meddPlanOfManagement || '',
                    meddComments: item.meddComments || '',
                    createdAt: item.createdAt || lastUpdated || new Date().toISOString(),
                    updatedAt: item.updatedAt || lastUpdated || new Date().toISOString()
                };
            }

            // ✅ Fallback for unexpected formats
            return {
                medicalHistoryDataId: index,
                medicalHistoryMasterId: 0,
                name: String(item),
                category: category,
                meddSelectedOption: 'yes',
                meddSince: '',
                meddIsRisk: false,
                meddNotes: '',
                meddPlanOfManagement: '',
                meddComments: '',
                createdAt: lastUpdated || new Date().toISOString(),
                updatedAt: lastUpdated || new Date().toISOString()
            };
        });
    }

    /**
     * Get complete medical history overview for a patient
     * This single endpoint returns all medical history data
     */
    static async getOverview(patientId: string | number): Promise<ResEither<AppError, OverviewResponse>> {
        try {
            const url = `/dev/api/patient/medicalhistorydata/overview/${patientId}`;
            
            logger.debug('[OverviewService] Fetching overview from:', url);
            
            const response = await api.client.get(url);
            
            logger.debug('[OverviewService] Raw API response:', JSON.stringify(response.data, null, 2));
            
            // ✅ Transform the data to ensure proper structure
            const raw = response.data;
            
            const transformedData: OverviewResponse = {
                pastHistory: {
                    count: raw.pastHistory?.count || 0,
                    isRisk: raw.pastHistory?.isRisk || false,
                    lastUpdated: raw.pastHistory?.lastUpdated || null,
                    items: this.transformHistoryItems(
                        raw.pastHistory?.items || [], 
                        'PASTHISTORY',
                        raw.pastHistory?.lastUpdated || null
                    )
                },
                surgicalHistory: {
                    count: raw.surgicalHistory?.count || 0,
                    isRisk: raw.surgicalHistory?.isRisk || false,
                    lastUpdated: raw.surgicalHistory?.lastUpdated || null,
                    items: this.transformHistoryItems(
                        raw.surgicalHistory?.items || [], 
                        'SURGICALHISTORY',
                        raw.surgicalHistory?.lastUpdated || null
                    )
                },
                familyHistory: {
                    count: raw.familyHistory?.count || 0,
                    isRisk: raw.familyHistory?.isRisk || false,
                    lastUpdated: raw.familyHistory?.lastUpdated || null,
                    items: this.transformHistoryItems(
                        raw.familyHistory?.items || [], 
                        'FAMILYHISTORY',
                        raw.familyHistory?.lastUpdated || null
                    )
                },
                personalHistory: {
                    count: raw.personalHistory?.count || 0,
                    isRisk: raw.personalHistory?.isRisk || false,
                    lastUpdated: raw.personalHistory?.lastUpdated || null,
                    items: this.transformHistoryItems(
                        raw.personalHistory?.items || [], 
                        'PERSONALHISTORY',
                        raw.personalHistory?.lastUpdated || null
                    )
                },
                drugAllergies: {
                    count: raw.drugAllergies?.count || 0,
                    isRisk: raw.drugAllergies?.isRisk || false,
                    lastUpdated: raw.drugAllergies?.lastUpdated || null,
                    items: this.transformHistoryItems(
                        raw.drugAllergies?.items || [], 
                        'DRUGALLERGIES',
                        raw.drugAllergies?.lastUpdated || null
                    )
                },
                currentMedications: {
                    count: raw.currentMedications?.count || 0,
                    isRisk: raw.currentMedications?.isRisk || null,
                    lastUpdated: raw.currentMedications?.lastUpdated || null,
                    items: Array.isArray(raw.currentMedications?.items) 
                        ? raw.currentMedications.items 
                        : []
                }
            };
            
            logger.info('[OverviewService] ✅ Overview loaded successfully for patient:', patientId);
            logger.debug('[OverviewService] Transformed data:', {
                pastHistory: {
                    count: transformedData.pastHistory.count,
                    items: transformedData.pastHistory.items.map(i => i.name)
                },
                surgicalHistory: {
                    count: transformedData.surgicalHistory.count,
                    items: transformedData.surgicalHistory.items.map(i => i.name)
                },
                familyHistory: {
                    count: transformedData.familyHistory.count,
                    items: transformedData.familyHistory.items.map(i => i.name)
                },
                personalHistory: {
                    count: transformedData.personalHistory.count,
                    items: transformedData.personalHistory.items.map(i => i.name)
                },
                drugAllergies: {
                    count: transformedData.drugAllergies.count,
                    items: transformedData.drugAllergies.items.map(i => i.name)
                },
                currentMedications: {
                    count: transformedData.currentMedications.count,
                    items: transformedData.currentMedications.items
                }
            });
            
            return ResEither.data(transformedData);
            
        } catch (e: any) {
            logger.error('[OverviewService] Failed to fetch overview:', {
                message: e.message,
                response: e.response?.data,
                status: e.response?.status,
                patientId
            });
            
            if (e.response?.status === 404) {
                logger.info('[OverviewService] No data found for patient:', patientId);
                // Return empty structure
                return ResEither.data({
                    pastHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    surgicalHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    familyHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    personalHistory: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    drugAllergies: { count: 0, isRisk: false, lastUpdated: null, items: [] },
                    currentMedications: { count: 0, isRisk: null, lastUpdated: null, items: [] }
                });
            }
            
            return ResEither.error(AppError.fromAny(e));
        }
    }
}