import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePastHistoryStore } from "../context";
import { pastHistoryNamespace } from "../../../../../../i18n/namespaces";
import { DiseaseRow } from "./diseaserow";
import { getStickyTop } from "../constants";

interface DiseaseTableProps {
    onSave: () => void;
}

export const DiseaseTable = observer(({ onSave }: DiseaseTableProps) => {
    const store = usePastHistoryStore();
    const { t } = useTranslation(pastHistoryNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.activeDiseaseCount;

    const handleClear = () => {
        store.clearForm();
        setShowClearConfirm(false);
    };

    return (
        <div>
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between top-[57px]"
                style={getStickyTop('TABLE_HEADER')}
            >
                <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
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
                                : "bg-teal-600 hover:bg-teal-700 text-white shadow-sm"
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

            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-3 "
                style={getStickyTop('COLUMN_HEADER')}
            >
                <div 
                    className="grid gap-4 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
                    style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">{t('columns.condition')}</div>
                    <div className="col-span-2">{t('columns.options')}</div>
                    <div className="col-span-2">{t('columns.since')}</div>
                    <div className="col-span-3">{t('columns.notes')}</div>
                    <div className="col-span-2 text-center">{t('columns.risk')}</div>
                    <div className="col-span-4">{t('columns.planOfManagement')}</div>
                </div>
            </div>

            <div className="bg-white">
    {store.sortedDiseases.map((entry) => {
        // ✅ Find original index in the diseases array (not sortedDiseases)
        const originalIndex = store.diseases.findIndex(
            d => d.medicalHistoryMasterId === entry.medicalHistoryMasterId
        );
        return (
            <DiseaseRow 
                key={entry.medicalHistoryMasterId} 
                entry={entry} 
                index={originalIndex} 
            />
        );
    })}
</div>

            {/* ✅ NEW: Search Bar with Dropdown */}
            <div className="border-t border-gray-200 px-6 py-4 bg-white">
                <div className="flex gap-2 items-start max-w-2xl relative">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Search for conditions to add..."
                            value={store.searchQuery}
                            onChange={(e) => store.setSearchQuery(e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                                store.duplicateError
                                    ? "border-red-300 focus:ring-red-500 bg-red-50"
                                    : "border-gray-300 focus:ring-teal-500 bg-white"
                            }`}
                        />
                        
                        {/* ✅ Search Results Dropdown */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto z-20">
                                {store.searchResults.map((item) => (
                                    <button
                                        key={item.medicalHistoryMasterId}
                                        onClick={() => store.addDiseaseFromSearch(item)}
                                        className="w-full text-left px-4 py-2 hover:bg-teal-50 transition-colors text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
                                    >
                                        {item.name}
                                    </button>
                                ))}
                            </div>
                        )}
                        
                        {/* ✅ No Results Message */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length === 0 && !store.isSearching && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-20">
                                <p className="text-sm text-gray-500 text-center">No conditions found matching "{store.searchQuery}"</p>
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