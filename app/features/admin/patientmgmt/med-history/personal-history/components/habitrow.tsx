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
    const isDisabled = entry.status === "No";

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors border-b border-gray-200">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
            >
                {/* Habit Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.habit}
                </div>

                {/* Status Dropdown */}
                <div className="col-span-2">
                    <select
                        value={entry.status}
                        onChange={(e) => store.updateHabitStatus(index, e.target.value as "No" | "Yes")}
                        className={`w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-pink-500 bg-white ${
                            entry.status === "Yes" ? "bg-green-50 text-green-800" : "bg-gray-50 text-gray-700"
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
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-pink-500"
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
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});