

import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { PastHistoryContext, usePastHistoryStore } from "./context";
import { PastHistoryStore } from "./store";
import { DiseaseTable } from "./components/diseasetable";
import { RecordsList } from "./components/recordlist";
import { RecordModal } from "./components/recordmodal";
import { getStickyTop } from "./constants";
import type { SavedPastHistory } from "./store";
import { ErrorBoundary } from "./errorboundary";


const PastHistoryContent = observer(() => {
    const store = usePastHistoryStore();
    
    // Proper type - not 'any'!
    const [selectedRecordForView, setSelectedRecordForView] = useState<SavedPastHistory | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);

    const handleSave = () => {
        const success = store.savePastHistory();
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
                            ? "text-teal-600 border-b-2 border-teal-600"
                            : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                    ADD
                </button>
                <button
                    onClick={() => store.setActiveTab("LIST")}
                    className={`px-6 py-3 font-medium transition-colors ${
                        store.activeTab === "LIST"
                            ? "text-teal-600 border-b-2 border-teal-600"
                            : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                    LIST
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto">
                {store.activeTab === "ADD" && (
                    <div>
              
                        <div 
                            className="sticky z-10 bg-white border-b border-gray-200 px-6 py-4"
                            style={getStickyTop('QUESTION')}
                        >
                            <div className="flex items-center gap-4">
                                <span className="font-medium text-gray-700">Past History?</span>
                                <button
                                    onClick={() => store.setHasPastHistory(true)}
                                    className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                        store.hasPastHistory === true
                                            ? "bg-green-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                    }`}
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => store.setHasPastHistory(false)}
                                    className={`px-4 py-1.5 rounded font-medium transition-colors text-sm ${
                                        store.hasPastHistory === false
                                            ? "bg-gray-500 text-white"
                                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                                    }`}
                                >
                                    No
                                </button>
                            </div>
                        </div>

                        {store.hasPastHistory === true && (
                            <DiseaseTable onSave={handleSave} />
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
                        <span className="font-medium">Past History Saved!</span>
                    </div>
                </div>
            )}

            {/* ✅ FIX #1: Extracted RecordModal component */}
            <RecordModal 
                record={selectedRecordForView} 
                onClose={() => setSelectedRecordForView(null)} 
            />
        </div>
    );
});

export default function PastHistoryView() {
    const store = useMemo(() => new PastHistoryStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PastHistoryContext.Provider value={store}>
            <PastHistoryContent />
        </PastHistoryContext.Provider>
    );
}