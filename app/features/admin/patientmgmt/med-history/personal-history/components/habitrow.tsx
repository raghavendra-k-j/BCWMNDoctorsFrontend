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
    
    const isDisabled = entry.status === "No" || entry.isReadOnly;
    const isActive = entry.status === "Yes";

    return (
        <div className={`px-6 py-3 hover:bg-gray-50 transition-colors border-b border-gray-200 ${
            isActive ? 'bg-yellow-50' : ''
        }`}>
            <div 
                className="grid gap-4 items-center" 
                style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
            >
                {/* Habit Name - ✅ Always black */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.habit}
                </div>

                {/* Status Dropdown - ✅ Read-only shows in green */}
                <div className="col-span-2">
                    <select
                        value={entry.status}
                        onChange={(e) => store.updateHabitStatus(index, e.target.value as "No" | "Yes")}
                        disabled={entry.isReadOnly}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white ${
                            entry.isReadOnly 
                                ? "text-grey-9v00 font-medium cursor-not-allowed bg-gray-50" 
                                : entry.status === "Yes" 
                                    ? "text-green-800 font-medium" 
                                    : "text-gray-700"
                        }`}
                    >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                    </select>
                </div>

                {/* Duration - ✅ BLACK text, no placeholder when disabled */}
                <div className="col-span-3">
                    <input
                        type="text"
                        placeholder={isDisabled ? "" : t('placeholders.duration')}
                        value={entry.duration || ""}
                        onChange={(e) => store.updateHabitDuration(index, e.target.value)}
                        disabled={isDisabled}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] font-medium text-gray-900 transition-colors ${
                            isDisabled
                                ? "cursor-not-allowed bg-gray-50"
                                : "placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
                        }`}
                    />
                </div>

                {/* Notes - ✅ BLACK text, no placeholder when disabled */}
                <div className="col-span-4">
                    <textarea
                        placeholder={isDisabled ? "" : t('placeholders.notes')}
                        value={entry.notes || ""}
                        onChange={(e) => store.updateHabitNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] font-medium text-gray-900 transition-colors resize-none ${
                            isDisabled
                                ? "cursor-not-allowed bg-gray-50"
                                : "placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});