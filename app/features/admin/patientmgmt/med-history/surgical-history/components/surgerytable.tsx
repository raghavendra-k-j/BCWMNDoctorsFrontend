import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useSurgicalHistoryStore } from "../context";
import { surgicalHistoryNamespace } from "../../../../../../i18n/namespaces";
import { SurgeryRow } from "./surgeryrow";
import { getStickyTop } from "../constants";

interface SurgeryTableProps {
    onSave: () => void;
}

export const SurgeryTable = observer(({ onSave }: SurgeryTableProps) => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    const activeCount = store.surgeries.filter(s => s.selectedOption !== "No").length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between"
                style={getStickyTop('TABLE_HEADER')}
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

            {/* Add Custom Surgery */}
            <div className="sticky bottom-0 border-t-2 border-gray-300 px-6 py-4 bg-gray-50">
                <div className="flex gap-2 items-center max-w-2xl">
                    <input
                        type="text"
                        placeholder={t('placeholders.addSurgery')}
                        value={store.newSurgeryName}
                        onChange={(e) => store.setNewSurgeryName(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && store.newSurgeryName.trim()) {
                                store.addCustomSurgery();
                            }
                        }}
                        className={`flex-1 px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                            store.duplicateError
                                ? "border-red-300 focus:ring-red-500 bg-red-50"
                                : "border-gray-300 focus:ring-blue-500 bg-white"
                        }`}
                    />
                    <button
                        onClick={() => store.addCustomSurgery()}
                        disabled={!store.newSurgeryName.trim()}
                        className="p-2 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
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