import { observer } from "mobx-react-lite";
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { runInAction } from "mobx";
import { useSurgicalHistoryStore } from "../context";
import { surgicalHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { SavedSurgicalHistory } from "../store";
import { api } from "@/infra/api/api";
import { logger } from '@/core/utils/logger';

interface RecordsListProps {
    onViewRecord: (record: SavedSurgicalHistory) => void;
    onEditRecord: (record: SavedSurgicalHistory) => void;
}

export const RecordsList = observer(({ onViewRecord, onEditRecord }: RecordsListProps) => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    const [isLoading, setIsLoading] = useState(false);
    const hasLoadedRef = useRef(false);

    useEffect(() => {
        if (hasLoadedRef.current) {
            return;
        }
        hasLoadedRef.current = true;

        const loadData = async () => {
            setIsLoading(true);

            try {
                const patientId = store.patientId;
                const visitId = store.visitId || 1;
                const visitType = store.visitType || 'Surg';
                
                const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
                
                const response = await api.client.get(url);
                
                if (!Array.isArray(response.data) || response.data.length === 0) {
                    logger.info('[RecordsList] No data from backend');
                    setIsLoading(false);
                    return;
                }

                const backendData = response.data;
                
                // ✅ FIXED: Use a Set to track unique medicalHistoryDataIds
                const processedIds = new Set<number>();
                const recordsMap = new Map<string, any[]>();
                
                backendData.forEach((item: any) => {
                    // ✅ Create unique key combining medicalHistoryDataId and medicalHistoryMasterId
                    const uniqueKey = `${item.medicalHistoryDataId}-${item.createdAt || Date.now()}`;
                    
                    if (!recordsMap.has(uniqueKey)) {
                        recordsMap.set(uniqueKey, []);
                    }
                    recordsMap.get(uniqueKey)!.push(item);
                    processedIds.add(item.medicalHistoryDataId);
                });
                
                const records: SavedSurgicalHistory[] = Array.from(recordsMap.entries()).map(([uniqueKey, items]) => {
                    const firstItem = items[0];
                    
                    return {
                        id: uniqueKey, // ✅ Use the unique key instead of just medicalHistoryDataId
                        date: new Date(firstItem.updatedAt || firstItem.createdAt || new Date()),
                        hasSurgicalHistory: true,
                        surgeries: items.map(item => {
                            const masterItem = store.surgeries.find(
                                s => s.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const selectedOptions = item.meddSelectedOption.split(",").map((s: string) => s.trim());
                            const isMultiSelect = masterItem?.inputType === "Multi Select";

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                surgery: masterItem?.surgery || "Unknown",
                                type: masterItem?.type || "single",
                                inputType: masterItem?.inputType || "Single Select",
                                options: masterItem?.options || [],
                                selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                notes: item.meddNotes || "",
                                risk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        })
                    };
                });
                
                logger.info('[RecordsList] Processed records:', records.length);
                
                runInAction(() => {
                    store.savedRecords = records;
                });
                
            } catch (error: any) {
                logger.error('[RecordsList] Error loading records:', {
                    status: error.response?.status,
                    message: error.message
                });
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="text-gray-500 text-lg mt-4">Loading records...</p>
            </div>
        );
    }

    if (store.savedRecords.length === 0) {
        return (
            <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 text-lg">{t('list.noRecords')}</p>
                <p className="text-gray-400 text-sm mt-2">{t('list.addRecordsPrompt')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
                    </svg>
                    <span className="font-bold text-blue-900 text-sm">{t('list.timeline')}</span>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                    {store.savedRecords.length} {store.savedRecords.length === 1 ? t('list.record') : t('list.records')}
                </span>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
                    <div className="grid grid-cols-12 gap-4 font-semibold text-[11px] text-gray-600 uppercase">
                        <div className="col-span-2">{t('list.date')}</div>
                        <div className="col-span-7">{t('list.surgeries')}</div>
                        <div className="col-span-3">{t('list.actions')}</div>
                    </div>
                </div>

                <div className="divide-y divide-gray-200">
                    {store.savedRecords.map((record) => {
                        const activeSurgeries = record.surgeries.filter(s => {
                            if (Array.isArray(s.selectedOption)) {
                                return s.selectedOption.length > 0;
                            }
                            const value = (s.selectedOption as string).toLowerCase();
                            return value !== "" && value !== "no" && value !== "select...";
                        });

                        const surgeryNames = activeSurgeries.map(s => s.surgery).join(", ");
                        const hasRisk = activeSurgeries.some(s => s.risk === "Yes");

                        return (
                            <div key={record.id}>
                                <div className="px-4 py-3 hover:bg-gray-50">
                                    <div className="grid grid-cols-12 gap-4 items-center">
                                        <div className="col-span-2">
                                            <div className="text-[13px] font-medium text-gray-900">
                                                {record.date.toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: '2-digit'
                                                })}
                                            </div>
                                        </div>
                                        <div className="col-span-7">
                                            <div className="flex items-center gap-2">
                                                <div className="text-[13px] text-gray-700">
                                                    {surgeryNames || t('list.noSurgeries')}
                                                </div>
                                                {hasRisk && (
                                                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded uppercase">
                                                        Risk
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="col-span-3 flex items-center gap-3">
                                            <button
                                                onClick={() => onEditRecord(record)}
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-[13px] font-medium"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => onViewRecord(record)}
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-[13px] font-medium"
                                            >
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                                                </svg>
                                                {t('buttons.view')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
});