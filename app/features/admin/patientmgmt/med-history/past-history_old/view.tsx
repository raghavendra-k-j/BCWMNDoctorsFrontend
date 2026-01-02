import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { PastHistoryContext, usePastHistoryStore } from "./context";
import { PastHistoryStore } from "./store";

const PastHistoryContent = observer(() => {
    const store = usePastHistoryStore();
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [selectedRecordForView, setSelectedRecordForView] = useState<any>(null);

    const activeCount = store.diseases.filter(d => d.status === "Yes").length;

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
                        {/* Past History Question - Fixed Position */}
                        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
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

                        {/* Disease Table */}
                        {store.hasPastHistory === true && (
                            <div>
                                {/* Table Header - Sticky */}
                                <div className="sticky top-[73px] z-10 bg-yellow-50 border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                                        </svg>
                                        <span className="font-bold text-gray-800 text-sm">PAST HISTORY</span>
                                        {activeCount > 0 && (
                                            <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded">
                                                {activeCount} active
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={handleSave}
                                        disabled={store.isSaving || activeCount === 0}
                                        className={`px-6 py-1.5 rounded font-medium transition-colors flex items-center gap-2 text-sm ${
                                            store.isSaving || activeCount === 0
                                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                                : "bg-teal-500 hover:bg-teal-600 text-white"
                                        }`}
                                    >
                                        {store.isSaving ? "Saving..." : "SAVE"}
                                    </button>
                                </div>

                                {/* Column Headers - Sticky */}
                                <div className="sticky top-[121px] z-10 bg-gray-50 border-b border-gray-200 px-6 py-2">
                                    <div className="grid grid-cols-16 gap-3 font-semibold text-[11px] text-gray-600 uppercase" style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}>
                                        <div className="col-span-3">Disease</div>
                                        <div className="col-span-2">Status</div>
                                        <div className="col-span-2">Since</div>
                                        <div className="col-span-3">Notes</div>
                                        <div className="col-span-2">Is Risk</div>
                                        <div className="col-span-4">Plan of Management</div>
                                    </div>
                                </div>

                                {/* Disease Rows */}
                                <div className="divide-y divide-gray-200">
                                    {store.diseases.map((entry, index) => {
                                        const isDisabled = entry.status !== "Yes";
                                        
                                        return (
                                            <div key={entry.disease} className="px-6 py-2 hover:bg-gray-50 transition-colors">
                                                <div className="grid grid-cols-16 gap-3 items-center" style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}>
                                                    {/* Disease Name */}
                                                    <div className="col-span-3 font-bold text-[13px] text-gray-900">
                                                        {entry.disease}
                                                    </div>

                                                    {/* Status - Dropdown */}
                                                    <div className="col-span-2">
                                                        <select
                                                            value={entry.status || ""}
                                                            onChange={(e) => store.updateDiseaseStatus(index, e.target.value as "Yes" | "No")}
                                                            className={`w-full px-1.5 py-1 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                                                                entry.status === "Yes" ? "bg-green-50 text-green-800" :
                                                                entry.status === "No" ? "bg-gray-50 text-gray-700" : "bg-white text-gray-500"
                                                            }`}
                                                        >
                                                            <option value="">-</option>
                                                            <option value="Yes">Yes</option>
                                                            <option value="No">No</option>
                                                        </select>
                                                    </div>

                                                    {/* Since */}
                                                    <div className="col-span-2">
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 2020"
                                                            value={entry.since}
                                                            onChange={(e) => store.updateDiseaseSince(index, e.target.value)}
                                                            disabled={isDisabled}
                                                            className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors ${
                                                                isDisabled
                                                                    ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                                                    : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                                                            }`}
                                                        />
                                                    </div>

                                                    {/* Notes */}
                                                    <div className="col-span-3">
                                                        <input
                                                            type="text"
                                                            placeholder="Notes..."
                                                            value={entry.notes}
                                                            onChange={(e) => store.updateDiseaseNotes(index, e.target.value)}
                                                            className="w-full px-2 py-1 border border-gray-200 rounded text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                                                        />
                                                    </div>

                                                    {/* Is Risk - Dropdown */}
                                                    <div className="col-span-2">
                                                        <select
                                                            value={entry.isRisk || ""}
                                                            onChange={(e) => store.updateDiseaseIsRisk(index, e.target.value as "Yes" | "No" | null)}
                                                            disabled={isDisabled}
                                                            className={`w-full px-1.5 py-1 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                                                                isDisabled ? "bg-gray-50 text-gray-400 cursor-not-allowed" :
                                                                entry.isRisk === "Yes" ? "bg-red-50 text-red-700" :
                                                                entry.isRisk === "No" ? "bg-gray-50 text-gray-700" : "bg-white text-gray-500"
                                                            }`}
                                                        >
                                                            <option value="">-</option>
                                                            <option value="Yes">Yes</option>
                                                            <option value="No">No</option>
                                                        </select>
                                                    </div>

                                                    {/* Plan of Management */}
                                                    <div className="col-span-4">
                                                        <input
                                                            type="text"
                                                            placeholder="Plan of management..."
                                                            value={entry.planOfManagement}
                                                            onChange={(e) => store.updateDiseasePlanOfManagement(index, e.target.value)}
                                                            disabled={isDisabled}
                                                            className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors ${
                                                                isDisabled
                                                                    ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                                                    : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                                                            }`}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Add Custom Disease */}
                                <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                                    <div className="flex gap-2 items-start">
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                placeholder="Add disease..."
                                                value={store.newDiseaseName}
                                                onChange={(e) => store.setNewDiseaseName(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === 'Enter') {
                                                        store.addCustomDisease();
                                                    }
                                                }}
                                                className={`w-full px-3 py-1.5 border rounded text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 ${
                                                    store.duplicateError
                                                        ? "border-red-300 focus:ring-red-500"
                                                        : "border-gray-200 focus:ring-teal-500"
                                                }`}
                                            />
                                            {store.duplicateError && (
                                                <p className="text-red-600 text-xs mt-1">{store.duplicateError}</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => store.addCustomDisease()}
                                            disabled={!store.newDiseaseName.trim()}
                                            className={`px-4 py-1.5 rounded font-medium text-[13px] transition-colors ${
                                                !store.newDiseaseName.trim()
                                                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                    : "bg-orange-400 hover:bg-orange-500 text-white"
                                            }`}
                                        >
                                            Add
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {store.activeTab === "LIST" && (
                    <div className="p-6">
                        {store.savedRecords.length === 0 ? (
                            <div className="text-center py-12">
                                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-gray-500 text-lg">No past history records to display</p>
                                <p className="text-gray-400 text-sm mt-2">Add records using the ADD tab</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {/* Timeline Header */}
                                <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                                        </svg>
                                        <span className="font-bold text-orange-900 text-sm">PAST HISTORY TIMELINE</span>
                                    </div>
                                    <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded">
                                        {store.savedRecords.length} {store.savedRecords.length === 1 ? 'record' : 'records'}
                                    </span>
                                </div>

                                {/* Single Box for All Records */}
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    {/* Table Header */}
                                    <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
                                        <div className="grid grid-cols-12 gap-4 font-semibold text-[11px] text-gray-600 uppercase">
                                            <div className="col-span-2">Date</div>
                                            <div className="col-span-8">Past History Complications</div>
                                            <div className="col-span-2">Actions</div>
                                        </div>
                                    </div>

                                    {/* All Records in Single Container */}
                                    <div className="divide-y divide-gray-200">
                                        {store.savedRecords.map((record) => {
                                            const activeDiseases = record.diseases.filter(d => d.status === "Yes");
                                            const complications = activeDiseases.map(d => d.disease).join(", ");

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
                                                            <div className="col-span-8">
                                                                <div className="text-[13px] text-gray-700">
                                                                    {complications || "No complications recorded"}
                                                                </div>
                                                            </div>
                                                            <div className="col-span-2">
                                                                <button
                                                                    onClick={() => setSelectedRecordForView(record)}
                                                                    className="flex items-center gap-1 text-teal-600 hover:text-teal-700 text-[13px] font-medium"
                                                                >
                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                                                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                                                                    </svg>
                                                                    View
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
                        )}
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

            {/* View Record Modal */}
            {selectedRecordForView && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                        {/* Modal Header */}
                        <div className="bg-teal-500 px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                                </svg>
                                <div>
                                    <h3 className="text-white font-bold text-lg">Past History Details</h3>
                                    <p className="text-teal-100 text-sm">
                                        {selectedRecordForView.date.toLocaleDateString('en-GB', {
                                            day: '2-digit',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedRecordForView(null)}
                                className="text-white hover:bg-teal-600 rounded p-1 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                            {selectedRecordForView.diseases.filter((d: any) => d.status === "Yes").length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    No active diseases recorded
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {selectedRecordForView.diseases
                                        .filter((d: any) => d.status === "Yes")
                                        .map((disease: any, index: number) => (
                                            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                                {/* Disease Header */}
                                                <div className="flex items-start justify-between mb-4 pb-3 border-b border-gray-200">
                                                    <h4 className="text-lg font-bold text-gray-900">{disease.disease}</h4>
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                                        Active
                                                    </span>
                                                </div>

                                                {/* Disease Details */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    {/* Since */}
                                                    {disease.since && (
                                                        <div className="bg-gray-50 rounded p-3">
                                                            <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Since</div>
                                                            <div className="text-sm text-gray-900">{disease.since}</div>
                                                        </div>
                                                    )}

                                                    {/* Is Risk */}
                                                    {disease.isRisk && (
                                                        <div className="bg-gray-50 rounded p-3">
                                                            <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Is Risk</div>
                                                            <div className={`text-sm font-medium ${
                                                                disease.isRisk === "Yes" ? "text-red-600" : "text-gray-900"
                                                            }`}>
                                                                {disease.isRisk}
                                                                {disease.isRisk === "Yes" && (
                                                                    <svg className="w-4 h-4 inline ml-1" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                                                                    </svg>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Notes */}
                                                    {disease.notes && (
                                                        <div className="col-span-2 bg-blue-50 rounded p-3">
                                                            <div className="text-xs font-semibold text-blue-700 uppercase mb-1">Notes</div>
                                                            <div className="text-sm text-gray-900">{disease.notes}</div>
                                                        </div>
                                                    )}

                                                    {/* Plan of Management */}
                                                    {disease.planOfManagement && (
                                                        <div className="col-span-2 bg-amber-50 rounded p-3">
                                                            <div className="text-xs font-semibold text-amber-700 uppercase mb-1">Plan of Management</div>
                                                            <div className="text-sm text-gray-900 whitespace-pre-wrap">{disease.planOfManagement}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
                            <button
                                onClick={() => setSelectedRecordForView(null)}
                                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded font-medium transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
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