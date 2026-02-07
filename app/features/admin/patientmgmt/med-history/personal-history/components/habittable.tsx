import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePersonalHistoryStore } from "../context";
import { personalHistoryNamespace } from "../../../../../../i18n/namespaces";
import { HabitRow } from "./habitrow";

interface HabitTableProps {
    onSave: () => void;
}

export const HabitTable = observer(({ onSave }: HabitTableProps) => {
    const store = usePersonalHistoryStore();
    const { t } = useTranslation(personalHistoryNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.habits.filter(h => {
        if (h.isReadOnly) return false; // Don't count read-only in "New" count
        
        if (h.type === "freetext") {
            return h.status.trim() !== "";
        }
        
        // For select types: count as active if NOT at default option
        return h.status !== h.defaultOption;
    }).length;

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
                    <svg className="w-5 h-5 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-pink-100 text-pink-800 text-xs font-medium rounded">
                            {activeCount} New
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
                    
                    <button
                        onClick={onSave}
                        disabled={store.isSaving || activeCount === 0}
                        className={`px-6 py-2 rounded font-medium transition-colors text-sm ${
                            store.isSaving || activeCount === 0
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-pink-600 hover:bg-pink-700 text-white shadow-sm"
                        }`}
                    >
                        {store.isSaving ? t('table.saving') : t('table.save')}
                    </button>
                </div>
            </div>

            {showClearConfirm && (
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Clear All New Entries?</h3>
                        <p className="text-sm text-gray-600 mb-6">This will reset all your new unsaved entries. Previously saved habits will remain. This action cannot be undone.</p>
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
                                Clear New Entries
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-3"
                style={{ top: '125px' }}
            >
                <div 
                    className="grid gap-4 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
                    style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">{t('columns.habit')}</div>
                    <div className="col-span-2">{t('columns.status')}</div>
                    <div className="col-span-3">{t('columns.duration')}</div>
                    <div className="col-span-4">{t('columns.notes')}</div>
                </div>
            </div>

            {/* ✅ UPDATED: Use sortedHabits instead of habits */}
            <div className="bg-white">
                {store.sortedHabits.map((entry) => {
                    // ✅ Find original index in the habits array (not sortedHabits)
                    const originalIndex = store.habits.findIndex(
                        h => h.medicalHistoryMasterId === entry.medicalHistoryMasterId
                    );
                    return (
                        <HabitRow 
                            key={`${entry.medicalHistoryMasterId}-${entry.habit}`} 
                            entry={entry} 
                            index={originalIndex} 
                        />
                    );
                })}
            </div>

            <div className="border-t border-gray-200 px-6 py-4 bg-white">
                <div className="flex flex-col gap-2">
                    <div className="flex gap-2 items-center max-w-2xl relative">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder={t('placeholders.addHabit')}
                                value={store.searchQuery}
                                onChange={(e) => store.setSearchQuery(e.target.value)}
                                className={`w-full px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                                    store.duplicateError
                                        ? "border-red-300 focus:ring-red-500 bg-red-50"
                                        : "border-gray-300 focus:ring-pink-500 bg-white"
                                }`}
                            />
                            
                            {store.isSearching && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <div className="w-4 h-4 border-2 border-pink-200 border-t-pink-600 rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>
                        
                        <button
                            onClick={() => {
                                if (store.searchQuery.trim()) {
                                    if (store.searchResults.length === 0) {
                                        store.addCustomHabit();
                                    }
                                }
                            }}
                            disabled={!store.searchQuery.trim()}
                            className="p-2 rounded-md text-gray-400 hover:text-pink-600 hover:bg-pink-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                            title="Add custom habit"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>

                    {store.searchResults.length > 0 && (
                        <div className="max-w-2xl border border-gray-200 rounded-md bg-white shadow-lg max-h-60 overflow-y-auto">
                            {store.searchResults.map((item) => (
                                <button
                                    key={item.medicalHistoryMasterId}
                                    onClick={() => store.addHabitFromSearch(item)}
                                    className="w-full px-3 py-2 text-left hover:bg-pink-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center justify-between group"
                                >
                                    <div className="flex-1">
                                        <span className="text-sm text-gray-700 font-medium block">{item.name}</span>
                                        {item.options && (
                                            <span className="text-xs text-gray-500 block mt-0.5">Options: {item.options}</span>
                                        )}
                                    </div>
                                    <svg className="w-4 h-4 text-gray-400 group-hover:text-pink-600 flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                            ))}
                        </div>
                    )}

                    {store.searchQuery.trim().length >= 2 && !store.isSearching && store.searchResults.length === 0 && (
                        <div className="max-w-2xl px-3 py-2 text-sm bg-gray-50 rounded-md border border-gray-200 flex items-start gap-2">
                            <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-gray-700 font-medium">No habit found: "{store.searchQuery}"</p>
                                <p className="text-gray-500 text-xs mt-1">
                                    This habit doesn't exist in the master data. Click + to add it as a custom habit.
                                </p>
                            </div>
                        </div>
                    )}

                    {store.duplicateError && (
                        <p className="text-red-600 text-xs mt-1 ml-1">{store.duplicateError}</p>
                    )}
                </div>
            </div>
        </div>
    );
});