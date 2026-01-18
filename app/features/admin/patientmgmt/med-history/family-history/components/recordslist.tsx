import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useRef } from "react";
import { runInAction } from "mobx";
import { useFamilyHistoryStore } from "../context";
import { familyHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { SavedFamilyHistory } from "../store";
import { api } from "@/infra/api/api";

interface RecordsListProps {
    onViewRecord: (record: SavedFamilyHistory) => void;
    onEditRecord: (record: SavedFamilyHistory) => void;
}

export const RecordsList = observer(({ onViewRecord, onEditRecord }: RecordsListProps) => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);
    const [isLoading, setIsLoading] = useState(false);
    const hasLoadedRef = useRef(false);

    useEffect(() => {
        // ✅ Prevent multiple runs
        if (hasLoadedRef.current) {
            return;
        }
        hasLoadedRef.current = true;

        const loadData = async () => {
            setIsLoading(true);

            try {
                // Read values ONCE (not reactive)
                const patientId = store.patientId;
                const visitId = store.visitId || 1;
                const visitType = store.visitType || 'Fam';
                
                const url = `/dev/api/patient/medicalhistorydata/${patientId}/${visitId}/${visitType}`;
                
                console.log('[RecordsList] Loading from:', url);
                
                const response = await api.client.get(url);
                
                console.log('[RecordsList] Got', response.data?.length || 0, 'records');
                
                if (!Array.isArray(response.data) || response.data.length === 0) {
                    console.log('[RecordsList] No data from backend');
                    setIsLoading(false);
                    return;
                }

                // ✅ Process data directly HERE - don't call store.loadPatientData()
                const backendData = response.data;
                
                // Group by medicalHistoryDataId
                const recordsMap = new Map<number, any[]>();
                
                backendData.forEach((item: any) => {
                    if (!recordsMap.has(item.medicalHistoryDataId)) {
                        recordsMap.set(item.medicalHistoryDataId, []);
                    }
                    recordsMap.get(item.medicalHistoryDataId)!.push(item);
                });
                
                // Convert to SavedFamilyHistory format
                const records: SavedFamilyHistory[] = Array.from(recordsMap.entries()).map(([id, items]) => {
                    const firstItem = items[0];
                    
                    return {
                        id: id.toString(),
                        date: new Date(firstItem.updatedAt || firstItem.createdAt || new Date()),
                        hasFamilyHistory: true,
                        conditions: items.map(item => {
                            const masterItem = store.conditions.find(
                                c => c.medicalHistoryMasterId === item.medicalHistoryMasterId
                            );

                            const selectedOptions = item.meddSelectedOption.split(",").map((s: string) => s.trim());
                            const isMultiSelect = masterItem?.inputType.toLowerCase() === "multi select";

                            return {
                                medicalHistoryMasterId: item.medicalHistoryMasterId,
                                medicalHistoryDataId: item.medicalHistoryDataId,
                                condition: masterItem?.condition || "Unknown",
                                inputType: masterItem?.inputType || "Single Select",
                                options: masterItem?.options || [],
                                selectedOption: isMultiSelect ? selectedOptions : item.meddSelectedOption,
                                notes: item.meddNotes || "",
                                isRisk: item.meddIsRisk ? "Yes" : "No",
                                planOfManagement: item.meddPlanOfManagement || "",
                                displayOrder: masterItem?.displayOrder || 999
                            };
                        })
                    };
                });
                
                console.log('[RecordsList] Processed', records.length, 'records');
                
                // ✅ Update store directly using runInAction - NO store method calls
                runInAction(() => {
                    store.savedRecords = records;
                });
                
                console.log('[RecordsList] ✅ Store updated');
                
            } catch (error: any) {
                console.log('[RecordsList] ❌ Error:', error.response?.status, error.message);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []); // Empty deps - run once only

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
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
            <div className="bg-purple-50 border border-purple-200 rounded-lg px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                    </svg>
                    <span className="font-bold text-purple-900 text-sm">{t('list.timeline')}</span>
                </div>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                    {store.savedRecords.length} {store.savedRecords.length === 1 ? t('list.record') : t('list.records')}
                </span>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
                    <div className="grid grid-cols-12 gap-4 font-semibold text-[11px] text-gray-600 uppercase">
                        <div className="col-span-2">{t('list.date')}</div>
                        <div className="col-span-7">{t('list.conditions')}</div>
                        <div className="col-span-3">{t('list.actions')}</div>
                    </div>
                </div>

                <div className="divide-y divide-gray-200">
                    {store.savedRecords.map((record) => {
                        const activeConditions = record.conditions.filter(c => {
                            if (Array.isArray(c.selectedOption)) {
                                return c.selectedOption.length > 0;
                            }
                            return c.selectedOption !== "" && 
                                   c.selectedOption !== "No" && 
                                   c.selectedOption !== "Select...";
                        });

                        const conditions = activeConditions.map(c => c.condition).join(", ");
                        const hasRisk = activeConditions.some(c => c.isRisk === "Yes");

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
                                                    {conditions || t('list.noConditions')}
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
                                                className="flex items-center gap-1 text-purple-600 hover:text-purple-700 text-[13px] font-medium"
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