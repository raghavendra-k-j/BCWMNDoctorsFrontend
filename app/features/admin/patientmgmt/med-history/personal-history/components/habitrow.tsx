import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usePersonalHistoryStore } from "../context";
import { personalHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { HabitEntry } from "../store";

interface HabitRowProps {
    entry: HabitEntry;
    index: number;
}

export const HabitRow = observer(({ entry, index }: HabitRowProps) => {
    const store = usePersonalHistoryStore();
    const { t } = useTranslation(personalHistoryNamespace);
    
    // ✅ Habit is disabled if status is "No" OR if it's read-only
    const isDisabled = entry.status === "No" || entry.isReadOnly;
    const isActive = entry.status === "Yes" && !entry.isReadOnly;

    return (
        <div className={`px-6 py-3 hover:bg-gray-50 transition-colors border-b border-gray-200 ${
            isActive ? 'bg-yellow-50' : ''
        } ${entry.isReadOnly ? 'bg-gray-100' : ''}`}>
            <div 
                className="grid gap-4 items-center" 
                style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
            >
                {/* Habit Name */}
                <div className={`col-span-3 font-bold text-[13px] ${
                    entry.isReadOnly ? 'text-gray-500' : 'text-gray-900'
                }`}>
                    {entry.habit}
                    {entry.isReadOnly && (
                        <span className="ml-2 text-xs font-normal text-gray-400">(Saved)</span>
                    )}
                </div>

                {/* Status Dropdown */}
                <div className="col-span-2">
                    <select
                        value={entry.status}
                        onChange={(e) => store.updateHabitStatus(index, e.target.value as "No" | "Yes")}
                        disabled={entry.isReadOnly}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white ${
                            entry.isReadOnly 
                                ? "text-gray-500 cursor-not-allowed bg-gray-50" 
                                : entry.status === "Yes" 
                                    ? "text-green-800 font-medium" 
                                    : "text-gray-700"
                        }`}
                    >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                    </select>
                </div>

                {/* Duration */}
                <div className="col-span-3">
                    <input
                        type="text"
                        placeholder={t('placeholders.duration')}
                        value={entry.duration}
                        onChange={(e) => store.updateHabitDuration(index, e.target.value)}
                        disabled={isDisabled}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] transition-colors bg-white ${
                            isDisabled
                                ? "text-gray-400 cursor-not-allowed bg-gray-50"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                        }`}
                    />
                </div>

                {/* Notes */}
                <div className="col-span-4">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateHabitNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] transition-colors resize-none bg-white ${
                            isDisabled
                                ? "text-gray-400 cursor-not-allowed bg-gray-50"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});