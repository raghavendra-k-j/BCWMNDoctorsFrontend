import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { PastHistoryContext, usePastHistoryStore } from "./context";
import { PastHistoryStore } from "./store";
import { DiseaseTable } from "./components/diseasetable";
import { RecordsList } from "./components/recordlist";
import { RecordModal } from "./components/recordmodal";
import { pastHistoryNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import type { SavedPastHistory } from "./store";
import { PatientVisitType, useOptPatientVisitContext } from "../../patient-visit-context";
import { useGynacMedicalHistorySave, type MedicalHistoryDataPayload } from "../../gynac/gynac-medical-history-context";
import { successToast } from "@/ui/components/toast";

const PastHistoryContent = observer(() => {
    const store = usePastHistoryStore();
    const { t } = useTranslation(pastHistoryNamespace);

    const [selectedRecordForView, setSelectedRecordForView] = useState<SavedPastHistory | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const patientVisitContext = useOptPatientVisitContext();
    const gynacSaveContext = useGynacMedicalHistorySave();

    const handleSave = async (isAuto = false) => {
        // If in GYNAE visit context and external save handler is available
        if (patientVisitContext != null && patientVisitContext.visitType === PatientVisitType.GYNAE && gynacSaveContext) {
            // Collect the active diseases data
            const activeDiseases = store.diseases.filter(d => {
                if (Array.isArray(d.selectedOption)) {
                    return d.selectedOption.length > 0;
                }
                return d.selectedOption !== "" && d.selectedOption !== "No";
            });

            // Build the payload in the expected format
            const payload: MedicalHistoryDataPayload[] = activeDiseases.map(d => {
                const selectedOptionStr = Array.isArray(d.selectedOption)
                    ? d.selectedOption.join(", ")
                    : d.selectedOption;

                return {
                    medicalHistoryDataId: d.medicalHistoryDataId || 0,
                    facilityId: 0,
                    branchId: 0,
                    patientId: gynacSaveContext.patientId,
                    visitId: gynacSaveContext.visitId,
                    visitType: "GYNAE",
                    pregnancyNo: 0,
                    medicalHistoryMasterId: d.medicalHistoryMasterId,
                    category: "PASTHISTORY",
                    name: d.disease,
                    meddSelectedOption: selectedOptionStr,
                    meddIsRisk: d.isRisk === "Yes",
                    meddSince: d.since || undefined,
                    meddNotes: d.notes || undefined,
                    meddPlanOfManagement: d.planOfManagement || undefined
                };
            });

            // Call the external save handler to store in gynac store (NO API call here)
            gynacSaveContext.savePastHistory(payload);

            if (!isAuto) {
                successToast("Past History data saved to GYNAE visit");
            }
            return;
        }

        // Original save logic for non-GYNAE visits
        const success = await store.savePastHistory();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
        }
    };

    const handleEditRecord = (record: SavedPastHistory) => {
        store.loadRecordForEditing(record);
    };

    // Auto-sync data to GynacStore when changes occur
    useEffect(() => {
        if (patientVisitContext?.visitType === PatientVisitType.GYNAE) {
            // Using a small timeout to debounce slightly and ensure render cycle completes
            const timer = setTimeout(() => {
                handleSave(true);
            }, 500);
            return () => clearTimeout(timer);
        }
    });

    if (store.isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-yellow-200 border-t-yellow-600 rounded-full animate-spin"></div>
                    <div className="text-gray-600 font-medium">Loading Past History...</div>
                    <div className="text-gray-400 text-sm">Fetching past history data from server</div>
                </div>
            </div>
        );
    }

    if (store.loadError) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-white">
                <div className="flex flex-col items-center gap-4 max-w-md text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Past History</h3>
                        <p className="text-gray-600 text-sm mb-1">We couldn't fetch the past history data.</p>
                        <p className="text-red-600 text-sm font-mono bg-red-50 px-3 py-2 rounded">{store.loadError}</p>
                    </div>

                    <button
                        onClick={() => store.loadMasterData()}
                        className="px-6 py-2.5 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Retry Loading
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200 bg-white">
                <button
                    onClick={() => store.setActiveTab("ADD")}
                    className={`px-6 py-3 font-medium transition-colors ${store.activeTab === "ADD"
                        ? "text-yellow-600 border-b-2 border-yellow-600"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    {t('tabs.add')}
                </button>
                <button
                    onClick={() => store.setActiveTab("LIST")}
                    className={`px-6 py-3 font-medium transition-colors ${store.activeTab === "LIST"
                        ? "text-yellow-600 border-b-2 border-yellow-600"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    {t('tabs.list')}
                </button>
            </div>

            <div className="flex-1 overflow-auto">
                {store.activeTab === "ADD" && (
                    <div>
                        {store.editingRecordId ? (
                            <div className="sticky top-0 z-10 bg-blue-50 border-b-2 border-blue-200 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span className="font-semibold text-blue-900">Currently Editing</span>
                                    <span className="text-blue-700">-</span>
                                    <span className="text-blue-800 font-medium">
                                        {(() => {
                                            const record = store.savedRecords.find(r => r.id === store.editingRecordId);
                                            return record ? record.date.toLocaleDateString('en-GB', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            }) : '';
                                        })()}
                                    </span>
                                    <button
                                        onClick={() => {
                                            store.editingRecordId = null;
                                            store.resetForm();
                                        }}
                                        className="ml-auto px-3 py-1 text-sm text-blue-700 hover:text-blue-900 font-medium flex items-center gap-1"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Cancel Edit
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                                <div className="flex items-center gap-4">
                                    <span className="font-medium text-gray-700">{t('question.label')}</span>
                                    <button
                                        onClick={() => store.setHasPastHistory(true)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${store.hasPastHistory === true
                                            ? "bg-green-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                            }`}
                                    >
                                        {t('question.yes')}
                                    </button>
                                    <button
                                        onClick={() => store.setHasPastHistory(false)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${store.hasPastHistory === false
                                            ? "bg-gray-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                            }`}
                                    >
                                        {t('question.no')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(store.hasPastHistory === true || store.editingRecordId) && (
                            <DiseaseTable onSave={() => handleSave(false)} />
                        )}
                    </div>
                )}

                {store.activeTab === "LIST" && (
                    <div className="p-6">
                        <RecordsList
                            onViewRecord={setSelectedRecordForView}
                            onEditRecord={handleEditRecord}
                        />
                    </div>
                )}
            </div>

            {/* Success Toast */}
            {showSuccessToast && (
                <div className="fixed top-4 right-4 z-50">
                    <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">
                            {store.editingRecordId ? "Record Updated Successfully!" : t('toast.success')}
                        </span>
                    </div>
                </div>
            )}

            <RecordModal
                record={selectedRecordForView}
                onClose={() => setSelectedRecordForView(null)}
            />
        </div>
    );
});

const gynacStoreCache = new Map<string, PastHistoryStore>();

export default function PastHistoryView() {
    const { patientId } = useParams();
    const patientVisitContext = useOptPatientVisitContext();

    const store = useMemo(() => {
        if (patientVisitContext?.visitType === PatientVisitType.GYNAE && patientId) {
            const key = `gynac_${patientId}`;
            if (!gynacStoreCache.has(key)) {
                gynacStoreCache.set(key, new PastHistoryStore());
            }
            return gynacStoreCache.get(key)!;
        }
        return new PastHistoryStore();
    }, [patientVisitContext?.visitType, patientId]);

    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        if (patientId) {
            const patientIdNum = parseInt(patientId, 10);

            const facilityId = 1;
            const branchId = 1;

            if (isNaN(patientIdNum) || patientIdNum === 0) {
                logger.error('[PastHistory] Invalid patient ID:', patientId);
                return;
            }

            // Only mount if patientID changed or store is empty (fresh)
            if (store.patientId !== patientIdNum || store.diseases.length === 0) {
                store.mount(patientIdNum, facilityId, branchId);
            }
        } else {
            logger.error('[PastHistory] No patient ID in URL!');
        }

        return () => {
            // Only unmount if NOT Gynae visit (or maybe never unmount for gynae to persist?)
            // If we unmount, we risk cleanup if needed. But store.unmount() is empty.
            // But if we want to support switching patients, we rely on key change.
            if (patientVisitContext?.visitType !== PatientVisitType.GYNAE) {
                store.unmount();
            }
        };
    }, [store, patientId, patientVisitContext?.visitType]);

    useEffect(() => {
        logger.debug("[PastHistory] Registering form with transcriber");
        const unregister = registerForm({
            id: 'past-history-form',
            name: 'Past History Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store]);



    return (
        <PastHistoryContext.Provider value={store}>
            <PastHistoryContent />
        </PastHistoryContext.Provider>
    );
}