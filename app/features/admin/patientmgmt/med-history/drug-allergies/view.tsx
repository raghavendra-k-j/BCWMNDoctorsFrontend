import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { DrugAllergiesContext, useDrugAllergiesStore } from "./context";
import { DrugAllergiesStore } from "./store";
import { AllergyTable } from "./components/allergytable";
import { RecordsList } from "./components/recordslist";
import { RecordModal } from "./components/recordmodal";
import { drugAllergiesNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import type { SavedDrugAllergies } from "./store";
import { getStickyTop } from "./constants";

const DrugAllergiesContent = observer(() => {
    const store = useDrugAllergiesStore();
    const { t } = useTranslation(drugAllergiesNamespace);
    
    const [selectedRecordForView, setSelectedRecordForView] = useState<SavedDrugAllergies | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const handleSave = () => {
        const success = store.saveDrugAllergies();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
        }
    };

    // ✅ NEW: Handle editing a record
    const handleEditRecord = (record: SavedDrugAllergies) => {
        store.loadRecordForEditing(record);
    };

    // Loading State
    if (store.isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
                    <div className="text-gray-600 font-medium">Loading Drug Allergies...</div>
                    <div className="text-gray-400 text-sm">Fetching drug allergy data from server</div>
                </div>
            </div>
        );
    }

    // Error State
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
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Drug Allergies</h3>
                        <p className="text-gray-600 text-sm mb-1">We couldn't fetch the drug allergies data.</p>
                        <p className="text-red-600 text-sm font-mono bg-red-50 px-3 py-2 rounded">{store.loadError}</p>
                    </div>

                    <button
                        onClick={() => store.loadMasterData()}
                        className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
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
                    className={`px-6 py-3 font-medium transition-colors ${
                        store.activeTab === "ADD"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                    {t('tabs.add')}
                </button>
                <button
                    onClick={() => store.setActiveTab("LIST")}
                    className={`px-6 py-3 font-medium transition-colors ${
                        store.activeTab === "LIST"
                            ? "text-blue-600 border-b-2 border-blue-600"
                            : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                    {t('tabs.list')}
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto">
                {store.activeTab === "ADD" && (
                    <div>
                        {/* ✅ UPDATED: Show editing indicator or Yes/No question */}
                        {store.editingRecordId ? (
                            // ✅ Editing Mode - Show record date
                            <div 
                                className="sticky z-10 bg-blue-50 border-b-2 border-blue-200 px-6 py-4"
                                style={getStickyTop('QUESTION')}
                            >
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
                            // ✅ Normal Mode - Show Yes/No question
                            <div 
                                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-4"
                                style={getStickyTop('QUESTION')}
                            >
                                <div className="flex items-center gap-4">
                                    <span className="font-medium text-gray-700">{t('question.label')}</span>
                                    <button
                                        onClick={() => store.setHasDrugAllergies(true)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                            store.hasDrugAllergies === true
                                                ? "bg-green-500 text-white"
                                                : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                        }`}
                                    >
                                        {t('question.yes')}
                                    </button>
                                    <button
                                        onClick={() => store.setHasDrugAllergies(false)}
                                        className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                            store.hasDrugAllergies === false
                                                ? "bg-gray-500 text-white"
                                                : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                        }`}
                                    >
                                        {t('question.no')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(store.hasDrugAllergies === true || store.editingRecordId) && (
                            <AllergyTable onSave={handleSave} />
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
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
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

export default function DrugAllergiesView() {
    const store = useMemo(() => new DrugAllergiesStore(), []);
    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    useEffect(() => {
        logger.debug("[DrugAllergies] Registering form with transcriber");
        const unregister = registerForm({
            id: 'drug-allergies-form',
            name: 'Drug Allergies Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store]);

    return (
        <DrugAllergiesContext.Provider value={store}>
            <DrugAllergiesContent />
        </DrugAllergiesContext.Provider>
    );
}