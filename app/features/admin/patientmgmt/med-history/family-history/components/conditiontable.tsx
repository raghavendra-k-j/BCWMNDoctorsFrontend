import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFamilyHistoryStore } from "../context";
import { familyHistoryNamespace } from "../../../../../../i18n/namespaces";
import { ConditionRow } from "./conditionrow";
import { RecordButton } from "@/features/transcribe";

interface ConditionTableProps {
    onSave: () => void;
}

export const ConditionTable = observer(({ onSave }: ConditionTableProps) => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.activeConditionCount;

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
                    <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                            {activeCount}
                        </span>
                    )}
                </div>
                
                <div className="flex items-center gap-2">
                    {/* {activeCount > 0 && (
                        <button
                            onClick={() => setShowClearConfirm(true)}
                            className="px-4 py-2 rounded font-medium transition-colors text-sm border border-gray-300 text-gray-700 hover:bg-gray-50"
                        >
                            Clear
                        </button>
                    )} */}

                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => {
                            console.log('[FamilyHistory] Transcription Result:', JSON.stringify(result.data, null, 2));
                            store.handleTranscriptionData(result.data);
                        }}
                    />
                    
                    <button
                        onClick={onSave}
                        disabled={store.isSaving || activeCount === 0}
                        className={`px-6 py-2 rounded font-medium transition-colors text-sm ${
                            store.isSaving || activeCount === 0
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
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
                    <div className="col-span-3">{t('columns.condition')}</div>
                    <div className="col-span-3">{t('columns.options')}</div>
                    <div className="col-span-4">{t('columns.notes')}</div>
                    <div className="col-span-2 text-center">{t('columns.risk')}</div>
                    <div className="col-span-4">{t('columns.planOfManagement')}</div>
                </div>
            </div>

            {/* ✅ UPDATED: Condition Rows - Use sortedConditions */}
            <div className="bg-white">
                {store.sortedConditions.map((entry) => {
                    // ✅ Find original index in the conditions array (not sortedConditions)
                    const originalIndex = store.conditions.findIndex(
                        c => c.medicalHistoryMasterId === entry.medicalHistoryMasterId
                    );
                    return (
                        <ConditionRow 
                            key={entry.medicalHistoryMasterId} 
                            entry={entry} 
                            index={originalIndex} 
                        />
                    );
                })}
            </div>

            {/* Search Bar with Dropdown */}
            <div className="border-t border-gray-200 px-6 py-4 bg-white">
                <div className="flex gap-2 items-start max-w-2xl relative">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Search to add more conditions..."
                            value={store.searchQuery}
                            onChange={(e) => store.setSearchQuery(e.target.value)}
                            className={`w-full px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                                store.duplicateError
                                    ? "border-red-300 focus:ring-red-500 bg-red-50"
                                    : "border-gray-300 focus:ring-purple-500 bg-white"
                            }`}
                        />
                        
                        {/* Search Results Dropdown */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto z-20">
                                {store.searchResults.map((item) => (
                                    <button
                                        key={item.medicalHistoryMasterId}
                                        onClick={() => store.addConditionFromSearch(item)}
                                        className="w-full text-left px-4 py-2 hover:bg-purple-50 transition-colors text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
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
                        
                        {/* No Results Message */}
                        {store.searchQuery.trim().length >= 2 && store.searchResults.length === 0 && !store.isSearching && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-20">
                                <p className="text-sm text-gray-500 text-center">
                                    No conditions found matching "{store.searchQuery}"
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