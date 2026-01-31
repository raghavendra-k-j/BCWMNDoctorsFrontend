import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFamilyHistoryStore } from "../context";
import { familyHistoryNamespace } from "../../../../../../i18n/namespaces";
import { ConditionRow } from "./conditionrow";

interface ConditionTableProps {
    onSave: () => void;
}

export const ConditionTable = observer(({ onSave }: ConditionTableProps) => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    
    const activeCount = store.conditions.filter(c => {
        if (Array.isArray(c.selectedOption)) {
            return c.selectedOption.length > 0;
        }
        return c.selectedOption !== "" && c.selectedOption !== "No";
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
                style={{ top: '105px' }}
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

            {/* Condition Rows */}
            <div className="bg-white">
                {store.conditions.map((entry, index) => (
                    <ConditionRow key={entry.condition} entry={entry} index={index} />
                ))}
            </div>

            {/* Add Custom Condition */}
            <div className="border-t-2 border-gray-300 px-6 py-5 bg-gray-50 mt-6 mb-20">
                <div className="flex gap-2 items-center max-w-2xl">
                    <input
                        type="text"
                        placeholder={t('placeholders.addCondition')}
                        value={store.newConditionName}
                        onChange={(e) => store.setNewConditionName(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && store.newConditionName.trim()) {
                                store.addCustomCondition();
                            }
                        }}
                        className={`flex-1 px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                            store.duplicateError
                                ? "border-red-300 focus:ring-red-500 bg-red-50"
                                : "border-gray-300 focus:ring-purple-500 bg-white"
                        }`}
                    />
                    <button
                        onClick={() => store.addCustomCondition()}
                        disabled={!store.newConditionName.trim()}
                        className="p-2 rounded-md text-gray-400 hover:text-purple-600 hover:bg-purple-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                        title="Add"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
                {store.duplicateError && (
                    <p className="text-red-600 text-xs mt-2 ml-1">{store.duplicateError}</p>
                )}
            </div>
        </div>
    );
});