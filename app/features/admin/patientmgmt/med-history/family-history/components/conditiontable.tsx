import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useFamilyHistoryStore } from "../context";
import { familyHistoryNamespace } from "../../../../../../i18n/namespaces";
import { ConditionRow } from "./conditionrow";
import { getStickyTop } from "../constants";

interface ConditionTableProps {
    onSave: () => void;
}

export const ConditionTable = observer(({ onSave }: ConditionTableProps) => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);
    const activeCount = store.conditions.filter(
        c => c.selectedOption !== "" && c.selectedOption !== "No"  // ✅ Filter empty string
    ).length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between"
                style={getStickyTop('TABLE_HEADER')}
            >
                <div className="flex items-center gap-3">
                    {/* Family Icon */}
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

            {/* Column Headers */}
            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-3"
                style={getStickyTop('COLUMN_HEADER')}
            >
                <div 
                    className="grid gap-3 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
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
            <div className="sticky bottom-0 border-t-2 border-gray-300 px-6 py-4 bg-gray-50">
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
                        title="Search"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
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