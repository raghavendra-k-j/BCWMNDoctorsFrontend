import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDrugAllergiesStore } from "../context";
import { drugAllergiesNamespace } from "../../../../../../i18n/namespaces";
import { AllergyRow } from "./allergyrow";

interface AllergyTableProps {
    onSave: () => void;
}

export const AllergyTable = observer(({ onSave }: AllergyTableProps) => {
    const store = useDrugAllergiesStore();
    const { t } = useTranslation(drugAllergiesNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.allergies.filter(a => a.status === "Yes").length;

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
                    <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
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

            {/* Clear Confirmation Dialog */}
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
                style={{ top: '105px' }}
            >
                <div 
                    className="grid gap-4 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
                    style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">{t('columns.allergen')}</div>
                    <div className="col-span-2">{t('columns.status')}</div>
                    <div className="col-span-4">{t('columns.notes')}</div>
                    <div className="col-span-2 text-center">{t('columns.risk')}</div>
                    <div className="col-span-5">{t('columns.planOfManagement')}</div>
                </div>
            </div>

            {/* Allergy Rows */}
            <div className="bg-white">
                {store.allergies.map((entry, index) => (
                    <AllergyRow key={entry.allergen} entry={entry} index={index} />
                ))}
            </div>

            {/* ✅ UPDATED: Search and Add Section */}
            <div className="border-t border-gray-200 px-6 py-4 bg-white">
                <div className="flex flex-col gap-2">
                    <div className="flex gap-2 items-center max-w-2xl relative">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder={t('placeholders.addAllergen') || "Search or add allergen..."}
                                value={store.searchQuery}
                                onChange={(e) => store.setSearchQuery(e.target.value)}
                                className={`w-full px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                                    store.duplicateError
                                        ? "border-red-300 focus:ring-red-500 bg-red-50"
                                        : "border-gray-300 focus:ring-red-500 bg-white"
                                }`}
                            />
                            
                            {store.isSearching && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <div className="w-4 h-4 border-2 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>
                        
                        <button
                            onClick={() => {
                                if (store.searchQuery.trim()) {
                                    if (store.searchResults.length === 0) {
                                        store.addCustomAllergen();
                                    }
                                }
                            }}
                            disabled={!store.searchQuery.trim()}
                            className="p-2 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                            title="Add custom allergen"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>

                    {/* ✅ Search Results Dropdown */}
                    {store.searchResults.length > 0 && (
                        <div className="max-w-2xl border border-gray-200 rounded-md bg-white shadow-lg max-h-60 overflow-y-auto">
                            {store.searchResults.map((item) => (
                                <button
                                    key={item.medicalHistoryMasterId}
                                    onClick={() => store.addAllergyFromSearch(item)}
                                    className="w-full px-3 py-2 text-left hover:bg-red-50 transition-colors border-b border-gray-100 last:border-b-0 flex items-center justify-between group"
                                >
                                    <div className="flex-1">
                                        <span className="text-sm text-gray-700 font-medium block">{item.name}</span>
                                    </div>
                                    <svg className="w-4 h-4 text-gray-400 group-hover:text-red-600 flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* ✅ No Results Message */}
                    {store.searchQuery.trim().length >= 2 && !store.isSearching && store.searchResults.length === 0 && (
                        <div className="max-w-2xl px-3 py-2 text-sm bg-gray-50 rounded-md border border-gray-200 flex items-start gap-2">
                            <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-gray-700 font-medium">No allergen found: "{store.searchQuery}"</p>
                                <p className="text-gray-500 text-xs mt-1">
                                    This allergen doesn't exist in the master data. Click + to add it as a custom allergen.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ✅ Duplicate Error */}
                    {store.duplicateError && (
                        <p className="text-red-600 text-xs mt-1 ml-1">{store.duplicateError}</p>
                    )}
                </div>
            </div>
        </div>
    );
});