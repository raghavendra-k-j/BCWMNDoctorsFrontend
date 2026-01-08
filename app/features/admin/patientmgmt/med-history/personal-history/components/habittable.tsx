import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usePersonalHistoryStore } from "../context";
import { personalHistoryNamespace } from "../../../../../../i18n/namespaces";
import { HabitRow } from "./habitrow";
import { getStickyTop } from "../constants";

interface HabitTableProps {
    onSave: () => void;
}

export const HabitTable = observer(({ onSave }: HabitTableProps) => {
    const store = usePersonalHistoryStore();
    const { t } = useTranslation(personalHistoryNamespace);
    const activeCount = store.habits.filter(h => h.status === "Yes").length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between"
                style={getStickyTop('TABLE_HEADER')}
            >
                <div className="flex items-center gap-3">
                    {/* Personal Icon */}
                    <svg className="w-5 h-5 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-base">{t('table.header')}</span>
                    {activeCount > 0 && (
                        <span className="px-3 py-1 bg-pink-100 text-pink-800 text-xs font-medium rounded">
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
                            : "bg-pink-600 hover:bg-pink-700 text-white shadow-sm"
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
                    style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">{t('columns.habit')}</div>
                    <div className="col-span-2">{t('columns.status')}</div>
                    <div className="col-span-3">{t('columns.duration')}</div>
                    <div className="col-span-4">{t('columns.notes')}</div>
                </div>
            </div>

            {/* Habit Rows */}
            <div className="bg-white">
                {store.habits.map((entry, index) => (
                    <HabitRow key={entry.habit} entry={entry} index={index} />
                ))}
            </div>

            {/* Add Custom Habit */}
            <div className="sticky bottom-0 border-t-2 border-gray-300 px-6 py-4 bg-gray-50">
                <div className="flex gap-2 items-center max-w-2xl">
                    <input
                        type="text"
                        placeholder={t('placeholders.addHabit')}
                        value={store.newHabitName}
                        onChange={(e) => store.setNewHabitName(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && store.newHabitName.trim()) {
                                store.addCustomHabit();
                            }
                        }}
                        className={`flex-1 px-3 py-2 border rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                            store.duplicateError
                                ? "border-red-300 focus:ring-red-500 bg-red-50"
                                : "border-gray-300 focus:ring-pink-500 bg-white"
                        }`}
                    />
                    <button
                        onClick={() => store.addCustomHabit()}
                        disabled={!store.newHabitName.trim()}
                        className="p-2 rounded-md text-gray-400 hover:text-pink-600 hover:bg-pink-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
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