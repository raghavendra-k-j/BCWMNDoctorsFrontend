// Component: Disease table with all disease rows

import { observer } from "mobx-react-lite";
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
   const activeCount = store.diseases.filter(d => d.selectedOption !== "" && d.selectedOption !== "No").length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between"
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
                    <div className="col-span-2">{t('columns.options')}</div>
                    <div className="col-span-2">{t('columns.since')}</div>
                    <div className="col-span-3">{t('columns.notes')}</div>
                    <div className="col-span-2 text-center">{t('columns.risk')}</div>
                    <div className="col-span-4">{t('columns.planOfManagement')}</div>
                </div>
            </div>

            {/* Disease Rows */}
            <div className="bg-white">
                {store.diseases.map((entry, index) => (
                    <DiseaseRow key={entry.disease} entry={entry} index={index} />
                ))}
            </div>

            {/* Add Custom Disease */}
            <div className="sticky bottom-0 border-t-2 border-gray-300 px-6 py-4 bg-gray-50">
                <div className="flex gap-2 items-center max-w-2xl">
                    <input
                        type="text"
                        placeholder={t('placeholders.addDisease')}
                        value={store.newDiseaseName}
                        onChange={(e) => store.setNewDiseaseName(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && store.newDiseaseName.trim()) {
                                store.addCustomDisease();
                            }
                        }}
                        className={`flex-1 px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                            store.duplicateError
                                ? "border-red-300 focus:ring-red-500 bg-red-50"
                                : "border-gray-300 focus:ring-teal-500 bg-white"
                        }`}
                    />
                    <button
                        onClick={() => store.addCustomDisease()}
                        disabled={!store.newDiseaseName.trim()}
                        className="p-2 rounded-md text-gray-400 hover:text-teal-600 hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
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