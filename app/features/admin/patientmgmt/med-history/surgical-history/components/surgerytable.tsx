import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSurgicalHistoryStore } from "../context";
import { surgicalHistoryNamespace } from "../../../../../../i18n/namespaces";
import { SurgeryRow } from "./surgeryrow";

interface SurgeryTableProps {
    onSave: () => void;
}

export const SurgeryTable = observer(({ onSave }: SurgeryTableProps) => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.activeSurgeryCount;

    const handleClear = () => {
        store.clearForm();
        setShowClearConfirm(false);
    };

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between"
                style={{ top: '57px' }}
            >
                <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                            {activeCount}
                        </span>
                    )}
                </div>
                
                <div className="flex items-center gap-2">
                    {activeCount > 0 && (
                        <button
                            onClick={() => setShowClearConfirm(true)}
                            className="px-4 py-2 rounded font-medium transition-colors text-sm border border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                            Clear
                        </button>
                    )}
                    
                    <button
                        onClick={onSave}
                        disabled={store.isSaving || activeCount === 0}
                        className={`px-6 py-2 rounded font-medium transition-colors text-sm ${
                            store.isSaving || activeCount === 0
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                        }`}
                    >
                        {store.isSaving ? t('table.saving') : t('table.save')}
                    </button>
                </div>
            </div>

            {showClearConfirm && (
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Clear All Entries?</h3>
                        <p className="text-sm text-gray-600 mb-6">This will reset all your unsaved entries. This action cannot be undone.</p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowClearConfirm(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleClear}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Clear All
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Column Headers */}
            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-3"
                style={{ top: '125px' }}
            >
                <div 
                    className="grid gap-4 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
                    style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">{t('columns.procedure')}</div>
                    <div className="col-span-3">{t('columns.options')}</div>
                    <div className="col-span-3">{t('columns.notes')}</div>
                    <div className="col-span-2 text-center">{t('columns.risk')}</div>
                    <div className="col-span-5">{t('columns.planOfManagement')}</div>
                </div>
            </div>

            {/* Surgery Rows */}
            <div className="bg-white">
                {store.surgeries.map((entry, index) => (
                    <SurgeryRow key={entry.surgery} entry={entry} index={index} />
                ))}
            </div>

            {/* ✅ NEW: Search Bar with Dropdown */}
            <div className="border-t border-gray-200 px-6 py-4 bg-white">
                <div className="flex gap-2 items-start max-w-2xl relative">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Search to add more surgeries..."
                            value={store.searchQuery}
                            onChange={(e) => store.setSearchQuery(e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                                store.duplicateError
                                    ? "border-red-300 focus:ring-red-500 bg-red-50"
                                    : "border-gray-300 focus:ring-blue-500 bg-white"
                            }`}
                        />
                        
                        {/* ✅ Search Results Dropdown */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto z-20">
                                {store.searchResults.map((item) => (
                                    <button
                                        key={item.medicalHistoryMasterId}
                                        onClick={() => store.addSurgeryFromSearch(item)}
                                        className="w-full text-left px-4 py-2 hover:bg-blue-50 transition-colors text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
                                    >
                                        <div className="font-medium">{item.name}</div>
                                        {item.options && (
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                Options: {item.options}
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                        
                        {/* ✅ No Results Message */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length === 0 && !store.isSearching && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-20">
                                <p className="text-sm text-gray-500 text-center">
                                    No surgeries found matching "{store.searchQuery}"
                                </p>
                            </div>
                        )}
                    </div>
                    
                    <div className="text-xs text-gray-500 mt-2">
                        {store.searchQuery.trim().length > 0 && store.searchQuery.trim().length < 2 && (
                            <span>Type at least 2 characters to search</span>
                        )}
                    </div>
                </div>
                
                {store.duplicateError && (
                    <p className="text-red-600 text-xs mt-2 ml-1">{store.duplicateError}</p>
                )}
            </div>
        </div>
    );
});