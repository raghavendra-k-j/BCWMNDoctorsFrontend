import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useDrugAllergiesStore } from "../context";
import { drugAllergiesNamespace } from "../../../../../../i18n/namespaces";
import { AllergyRow } from "./allergyrow";
import { getStickyTop } from "../constants";

interface AllergyTableProps {
    onSave: () => void;
}

export const AllergyTable = observer(({ onSave }: AllergyTableProps) => {
    const store = useDrugAllergiesStore();
    const { t } = useTranslation(drugAllergiesNamespace);
    const activeCount = store.allergies.filter(a => a.status === "Yes").length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between"
                style={getStickyTop('TABLE_HEADER')}
            >
                <div className="flex items-center gap-3">
                    {/* Alert Icon */}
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

            {/* Column Headers */}
            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-3"
                style={getStickyTop('COLUMN_HEADER')}
            >
                <div 
                    className="grid gap-3 font-semibold text-[11px] text-gray-600 uppercase tracking-wide" 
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

            {/* Add Custom Allergen */}
            <div className="sticky bottom-0 border-t-2 border-gray-300 px-6 py-4 bg-gray-50">
                <div className="flex gap-2 items-center max-w-2xl">
                    <input
                        type="text"
                        placeholder={t('placeholders.addAllergen')}
                        value={store.newAllergenName}
                        onChange={(e) => store.setNewAllergenName(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && store.newAllergenName.trim()) {
                                store.addCustomAllergen();
                            }
                        }}
                        className={`flex-1 px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                            store.duplicateError
                                ? "border-red-300 focus:ring-red-500 bg-red-50"
                                : "border-gray-300 focus:ring-red-500 bg-white"
                        }`}
                    />
                    <button
                        onClick={() => store.addCustomAllergen()}
                        disabled={!store.newAllergenName.trim()}
                        className="p-2 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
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