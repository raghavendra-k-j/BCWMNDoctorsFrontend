import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { FamilyHistoryContext, useFamilyHistoryStore } from "./context";
import { FamilyHistoryStore } from "./store";
import { ConditionTable } from "./components/conditiontable";
import { RecordsList } from "./components/recordslist";
import { RecordModal } from "./components/recordmodal";
import { familyHistoryNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import type { SavedFamilyHistory } from "./store";
import { PatientVisitType, useOptPatientVisitContext } from "../../patient-visit-context";
import { useGynacMedicalHistorySave, type MedicalHistoryDataPayload } from "../../gynac/gynac-medical-history-context";
import { successToast } from "@/ui/components/toast";

const FamilyHistoryContent = observer(() => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);

    const [selectedRecordForView, setSelectedRecordForView] = useState<SavedFamilyHistory | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const patientVisitContext = useOptPatientVisitContext();
    const gynacSaveContext = useGynacMedicalHistorySave();

    const handleSave = async (isAuto = false) => {
        // If in GYNAE visit context and external save handler is available
        if (patientVisitContext != null && patientVisitContext.visitType === PatientVisitType.GYNAE && gynacSaveContext) {
            // Collect the active conditions data
            const activeConditions = store.conditions.filter(c => {
                if (Array.isArray(c.selectedOption)) {
                    return c.selectedOption.length > 0;
                }
                const value = (c.selectedOption as string).toLowerCase();
                return value !== "" && value !== "no";
            });

            // Build the payload in the expected format
            const payload: MedicalHistoryDataPayload[] = activeConditions.map(c => {
                const selectedOptionStr = Array.isArray(c.selectedOption)
                    ? c.selectedOption.join(", ")
                    : c.selectedOption;

                return {
                    medicalHistoryDataId: c.medicalHistoryDataId || 0,
                    facilityId: 0,
                    branchId: 0,
                    patientId: gynacSaveContext.patientId,
                    visitId: gynacSaveContext.visitId,
                    visitType: "GYNAE",
                    pregnancyNo: 0,
                    medicalHistoryMasterId: c.medicalHistoryMasterId,
                    category: "FAMILYHISTORY",
                    name: c.condition,
                    meddSelectedOption: selectedOptionStr,
                    meddIsRisk: c.isRisk === "Yes",
                    meddSince: undefined,
                    meddNotes: c.notes || undefined,
                    meddPlanOfManagement: c.planOfManagement || undefined
                };
            });

            // Call the external save handler to store in gynac store
            gynacSaveContext.savePastHistory(payload);
            if (!isAuto) {
                successToast("Family History data saved to GYNAE visit");
            }
            return;
        }

        // Original save logic for non-GYNAE visits
        const success = await store.saveFamilyHistory();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
        }
    };

    // ✅ NEW: Handle editing a record
    const handleEditRecord = (record: SavedFamilyHistory) => {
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
                    <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                    <div className="text-gray-600 font-medium">Loading Family History...</div>
                    <div className="text-gray-400 text-sm">Fetching family history data from server</div>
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
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Family History</h3>
                        <p className="text-gray-600 text-sm mb-1">We couldn't fetch the family history data.</p>
                        <p className="text-red-600 text-sm font-mono bg-red-50 px-3 py-2 rounded">{store.loadError}</p>
                    </div>

                    <button
                        onClick={() => store.loadMasterData()}
                        className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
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
                        ? "text-purple-600 border-b-2 border-purple-600"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    {t('tabs.add')}
                </button>
                <button
                    onClick={() => store.setActiveTab("LIST")}
                    className={`px-6 py-3 font-medium transition-colors ${store.activeTab === "LIST"
                        ? "text-purple-600 border-b-2 border-purple-600"
                        : "text-gray-500 hover:text-gray-700"
                        }`}
                >
                    {t('tabs.list')}
                </button>
            </div>

            <div className="flex-1 overflow-auto">
                {store.activeTab === "ADD" && (
                    <div>
                        {/* ✅ UPDATED: Show editing indicator or Yes/No question */}
                        {store.editingRecordId ? (
                            // ✅ Editing Mode - Show record date
                            <div className="sticky top-0 z-10 bg-purple-50 border-b-2 border-purple-200 px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span className="font-semibold text-purple-900">Currently Editing</span>
                                    <span className="text-purple-700">-</span>
                                    <span className="text-purple-800 font-medium">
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
                                        className="ml-auto px-3 py-1 text-sm text-purple-700 hover:text-purple-900 font-medium flex items-center gap-1"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Cancel Edit
                                    </button>
                                </div>
                            </div>
                        ) : (
                            // ✅ Normal Mode - Show Yes/No question
                            <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                                <div className="flex items-center gap-4">
                                    <span className="font-medium text-gray-700">{t('question.label')}</span>
                                    <button
                                        onClick={() => store.setHasFamilyHistory(true)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${store.hasFamilyHistory === true
                                            ? "bg-green-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                            }`}
                                    >
                                        {t('question.yes')}
                                    </button>
                                    <button
                                        onClick={() => store.setHasFamilyHistory(false)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${store.hasFamilyHistory === false
                                            ? "bg-gray-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                            }`}
                                    >
                                        {t('question.no')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(store.hasFamilyHistory === true || store.editingRecordId) && (
                            <ConditionTable onSave={() => handleSave(false)} />
                        )}
                    </div>
                )}

                {store.activeTab === "LIST" && (
                    <div className="p-6">
                        {/* ✅ UPDATED: Pass both onViewRecord and onEditRecord */}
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

const gynacFamilyStoreCache = new Map<string, FamilyHistoryStore>();

export default function FamilyHistoryView() {
    const { patientId } = useParams();
    const patientVisitContext = useOptPatientVisitContext();

    const store = useMemo(() => {
        if (patientVisitContext?.visitType === PatientVisitType.GYNAE && patientId) {
            const key = `gynac_family_${patientId}`;
            if (!gynacFamilyStoreCache.has(key)) {
                gynacFamilyStoreCache.set(key, new FamilyHistoryStore());
            }
            return gynacFamilyStoreCache.get(key)!;
        }
        return new FamilyHistoryStore();
    }, [patientVisitContext?.visitType, patientId]);

    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        if (patientId) {
            const patientIdNum = parseInt(patientId, 10);

            // ✅ TODO: Get from auth context if available
            const facilityId = 1;
            const branchId = 1;

            if (isNaN(patientIdNum) || patientIdNum === 0) {
                console.error('❌ Invalid patient ID:', patientId);
                return;
            }

            // Only mount if patientID changed or store is empty (fresh)
            if (store.patientId !== patientIdNum || store.conditions.length === 0) {
                store.mount(patientIdNum, facilityId, branchId);
            }
        } else {
            console.error('❌ No patient ID in URL!');
        }

        return () => {
            if (patientVisitContext?.visitType !== PatientVisitType.GYNAE) {
                store.unmount();
            }
        };
    }, [store, patientId, patientVisitContext?.visitType]);

    useEffect(() => {
        logger.debug("[FamilyHistory] Registering form with transcriber");
        const unregister = registerForm({
            id: 'family-history-form',
            name: 'Family History Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store]);

    return (
        <FamilyHistoryContext.Provider value={store}>
            <FamilyHistoryContent />
        </FamilyHistoryContext.Provider>
    );
}