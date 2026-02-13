import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { FamilyHistoryContext, useFamilyHistoryStore } from "./context";
import { FamilyHistoryStore } from "./store";
import { ConditionTable } from "./components/conditiontable";
import { familyHistoryNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import { PatientVisitType, useOptPatientVisitContext } from "../../patient-visit-context";
import { useGynacMedicalHistorySave, type MedicalHistoryDataPayload } from "../../gynac/utils/context/gynac-medical-history-context";
import { successToast } from "@/ui/components/toast";

const FamilyHistoryContent = observer(() => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);

    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const patientVisitContext = useOptPatientVisitContext();
    const gynacSaveContext = useGynacMedicalHistorySave();

    const handleSave = async () => {
        if (patientVisitContext != null && patientVisitContext.visitType === PatientVisitType.GYNAE && gynacSaveContext) {
            const activeConditions = store.conditions.filter(c => {
                if (Array.isArray(c.selectedOption)) {
                    return c.selectedOption.length > 0;
                }
                const value = (c.selectedOption as string).toLowerCase();
                return value !== "" && value !== "no";
            });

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

            gynacSaveContext.savePastHistory(payload);
            successToast("Family History data saved to GYNAE visit");
            return;
        }

        const success = await store.saveFamilyHistory();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
            
            // ✅ Reload patient data after successful save
            await store.loadPatientData();
        }
    };

    // ✅ Load patient data when component mounts if not first visit
    useEffect(() => {
        if (!store.isFirstVisit && store.hasExistingData && store.savedRecords.length === 0) {
            logger.info("[FamilyHistoryView] Loading patient data for subsequent visit editing...");
            store.loadPatientData();
        }
    }, [store.isFirstVisit, store.hasExistingData]);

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
            {/* ✅ Removed tab navigation - No more LIST tab */}
            
            <div className="flex-1 overflow-auto">
                {/* ✅ Show question header ONLY for first visit */}
                {store.isFirstVisit && !store.hasExistingData && (
                    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center gap-4">
                            <span className="font-medium text-gray-700">{t('question.label')}</span>
                            <button
                                onClick={() => store.setHasFamilyHistory(true)}
                                className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                    store.hasFamilyHistory === true
                                        ? "bg-green-500 text-white"
                                        : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                }`}
                            >
                                {t('question.yes')}
                            </button>
                            <button
                                onClick={() => store.setHasFamilyHistory(false)}
                                className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                    store.hasFamilyHistory === false
                                        ? "bg-gray-500 text-white"
                                        : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                }`}
                            >
                                {t('question.no')}
                            </button>
                        </div>
                    </div>
                )}

                {/* ✅ Show editing banner for subsequent visits */}
                {!store.isFirstVisit && store.hasExistingData && (
                    <div className="sticky top-0 z-10 bg-purple-50 border-b-2 border-purple-200 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span className="font-semibold text-purple-900">
                                Editing Existing Family History
                            </span>
                            <span className="text-purple-700 text-sm">
                                - You can modify existing entries or add new conditions
                            </span>
                        </div>
                    </div>
                )}

                {/* ✅ Show table for both first and subsequent visits */}
                {((store.isFirstVisit && store.hasFamilyHistory === true) || 
                  (!store.isFirstVisit && store.hasExistingData)) && (
                    <ConditionTable onSave={handleSave} />
                )}
            </div>

            {/* Success Toast */}
            {showSuccessToast && (
                <div className="fixed top-4 right-4 z-50">
                    <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Family History Saved Successfully!</span>
                    </div>
                </div>
            )}
        </div>
    );
});

export default function FamilyHistoryView() {
    const store = useMemo(() => new FamilyHistoryStore(), []);
    const { registerForm } = useGlobalTranscriber();
    const { patientId } = useParams();

    useEffect(() => {
        if (patientId) {
            const facilityId = 1;
            const branchId = 1;

            logger.info('🔄 Loading family history for patient:', patientId);
            
            store.reset();
            store.mount(patientId, facilityId, branchId);
        } else {
            logger.error('[FamilyHistory] No patient ID in URL');
        }

        return () => store.unmount();
    }, [store, patientId]);

    useEffect(() => {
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