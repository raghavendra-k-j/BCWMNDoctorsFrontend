import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { PersonalHistoryContext, usePersonalHistoryStore } from "./context";
import { PersonalHistoryStore } from "./store";
import { HabitTable } from "./components/habittable";
import { personalHistoryNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import { PatientVisitType, useOptPatientVisitContext } from "../../patient-visit-context";
import { useGynacMedicalHistorySave, type MedicalHistoryDataPayload } from "../../gynac/utils/context/gynac-medical-history-context";
import { successToast } from "@/ui/components/toast";

const PersonalHistoryContent = observer(() => {
    const store = usePersonalHistoryStore();
    const { t } = useTranslation(personalHistoryNamespace);

    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const patientVisitContext = useOptPatientVisitContext();
    const gynacSaveContext = useGynacMedicalHistorySave();

    const handleSave = async () => {
        if (patientVisitContext != null && patientVisitContext.visitType === PatientVisitType.GYNAE && gynacSaveContext) {
            const activeHabits = store.habits.filter(h => h.status === "Yes" && !h.isReadOnly);

            const payload: MedicalHistoryDataPayload[] = activeHabits.map(h => {
                return {
                    medicalHistoryDataId: h.medicalHistoryDataId || 0,
                    facilityId: 0,
                    branchId: 0,
                    patientId: gynacSaveContext.patientId,
                    visitId: gynacSaveContext.visitId,
                    visitType: "GYNAE",
                    pregnancyNo: 0,
                    medicalHistoryMasterId: h.medicalHistoryMasterId,
                    category: "PERSONALHISTORY",
                    name: h.habit,
                    meddSelectedOption: h.status,
                    meddIsRisk: false,
                    meddSince: h.duration || undefined,
                    meddNotes: h.notes || undefined,
                    meddPlanOfManagement: undefined
                };
            });

            gynacSaveContext.savePastHistory(payload);
            successToast("Personal History data saved to GYNAE visit");
            return;
        }

        const success = await store.savePersonalHistory();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
            
            await store.loadPatientData();
        }
    };

    useEffect(() => {
        if (!store.isFirstVisit && store.hasExistingData) {
            logger.info("[PersonalHistoryView] Loading patient data for subsequent visit...");
            store.loadPatientData();
        }
    }, [store.isFirstVisit, store.hasExistingData]);

    if (store.isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin"></div>
                    <div className="text-gray-600 font-medium">Loading Personal History...</div>
                    <div className="text-gray-400 text-sm">Fetching personal history data from server</div>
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
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Personal History</h3>
                        <p className="text-gray-600 text-sm mb-1">We couldn't fetch the personal history data.</p>
                        <p className="text-red-600 text-sm font-mono bg-red-50 px-3 py-2 rounded">{store.loadError}</p>
                    </div>

                    <button
                        onClick={() => store.loadMasterData()}
                        className="px-6 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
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
            <div className="flex-1 overflow-auto">
                {/* ✅ FIRST VISIT: Show question header */}
                {store.isFirstVisit && !store.hasExistingData && (
                    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center gap-4">
                            <span className="font-medium text-gray-700">Does patient have personal history?</span>
                            <button
                                onClick={() => store.setHasPersonalHistory(true)}
                                className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                    store.hasPersonalHistory === true
                                        ? "bg-green-500 text-white"
                                        : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                }`}
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => store.setHasPersonalHistory(false)}
                                className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                    store.hasPersonalHistory === false
                                        ? "bg-gray-500 text-white"
                                        : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                }`}
                            >
                                No
                            </button>
                        </div>
                    </div>
                )}

                {/* ✅ SUBSEQUENT VISIT: Show add banner with corrected text */}
                {!store.isFirstVisit && store.hasExistingData && (
                    <div className="sticky top-0 z-10 bg-pink-50 border-b-2 border-pink-200 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                            </svg>
                            <div className="flex-1">
                                <span className="font-semibold text-pink-900">
                                    Add Personal History
                                </span>
                                <span className="text-pink-700 text-sm ml-2">
                                    - Previously saved habits are showing . You can only add new habits.
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ✅ Show table for both first visit (after Yes) and subsequent visits */}
                {((store.isFirstVisit && store.hasPersonalHistory === true) || 
                  (!store.isFirstVisit && store.hasExistingData)) && (
                    <HabitTable onSave={handleSave} />
                )}
            </div>

            {/* Success Toast */}
            {showSuccessToast && (
                <div className="fixed top-4 right-4 z-50">
                    <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Personal History Saved Successfully!</span>
                    </div>
                </div>
            )}
        </div>
    );
});

export default function PersonalHistoryView() {
    const store = useMemo(() => new PersonalHistoryStore(), []);
    const { registerForm } = useGlobalTranscriber();
    const { patientId } = useParams();

    useEffect(() => {
        if (patientId) {
            const facilityId = 1;
            const branchId = 1;

            logger.info('🔄 Loading personal history for patient:', patientId);
            
            store.reset();
            store.mount(patientId, facilityId, branchId);
        } else {
            logger.error('[PersonalHistory] No patient ID in URL');
        }

        return () => store.unmount();
    }, [store, patientId]);

    useEffect(() => {
        const unregister = registerForm({
            id: 'personal-history-form',
            name: 'Personal History Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store]);

    return (
        <PersonalHistoryContext.Provider value={store}>
            <PersonalHistoryContent />
        </PersonalHistoryContext.Provider>
    );
}