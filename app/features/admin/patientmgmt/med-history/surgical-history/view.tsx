import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { SurgicalHistoryContext, useSurgicalHistoryStore } from "./context";
import { SurgicalHistoryStore } from "./store";
import { SurgeryTable } from "./components/surgerytable";
import { RecordsList } from "./components/recordslist";
import { RecordModal } from "./components/recordmodal";
import { surgicalHistoryNamespace } from "../../../../../i18n/namespaces";
import { useGlobalTranscriber } from '@/features/transcribe/global/context';
import { logger } from '@/core/utils/logger';
import type { SavedSurgicalHistory } from "./store";

const SurgicalHistoryContent = observer(() => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    
    const [selectedRecordForView, setSelectedRecordForView] = useState<SavedSurgicalHistory | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const handleSave = () => {
        const success = store.saveSurgicalHistory();
        if (success) {
            setShowSuccessToast(true);
            setTimeout(() => setShowSuccessToast(false), 3000);
        }
    };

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
                        {/* Question */}
                        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
                            <div className="flex items-center gap-4">
                                <span className="font-medium text-gray-700">{t('question.label')}</span>
                                <button
                                    onClick={() => store.setHasSurgicalHistory(true)}
                                    className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                        store.hasSurgicalHistory === true
                                            ? "bg-green-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                    }`}
                                >
                                    {t('question.yes')}
                                </button>
                                <button
                                    onClick={() => store.setHasSurgicalHistory(false)}
                                    className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                        store.hasSurgicalHistory === false
                                            ? "bg-gray-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                    }`}
                                >
                                    {t('question.no')}
                                </button>
                            </div>
                        </div>

                        {store.hasSurgicalHistory === true && (
                            <SurgeryTable onSave={handleSave} />
                        )}
                    </div>
                )}

                {store.activeTab === "LIST" && (
                    <div className="p-6">
                        <RecordsList onViewRecord={setSelectedRecordForView} />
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
                        <span className="font-medium">{t('toast.success')}</span>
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

export default function SurgicalHistoryView() {
    const store = useMemo(() => new SurgicalHistoryStore(), []);
    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Register form with global transcriber for voice input
    useEffect(() => {
        logger.debug("[SurgicalHistory] Registering form with transcriber");
        const unregister = registerForm({
            id: 'surgical-history-form',
            name: 'Surgical History Form',
            getPrompt: () => store.getTranscriptionPrompt(),
            handleData: (data) => store.handleTranscriptionData(data)
        });
        return unregister;
    }, [registerForm, store]);

    return (
        <SurgicalHistoryContext.Provider value={store}>
            <SurgicalHistoryContent />
        </SurgicalHistoryContext.Provider>
    );
}