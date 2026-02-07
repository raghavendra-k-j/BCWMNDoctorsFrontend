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
    
    // ✅ FIXED: Helper to check if status indicates "no habit"
    const isNegativeStatus = (status: string): boolean => {
        const normalized = status.toLowerCase().trim();
        return normalized === "" || normalized === "no" || normalized === "nil" || normalized === "none";
    };
    
    // ✅ CORRECT: Disable duration/notes when status indicates "no habit"
    const isDisabled = entry.isReadOnly || 
        (entry.type !== "freetext" && isNegativeStatus(entry.status));

    // ✅ CORRECT: Yellow highlight when:
    // - Read-only (saved), OR
    // - Status is NOT negative (meaning user has selected a positive option)
    const isActive = entry.isReadOnly || 
        (entry.type === "freetext" ? entry.status.trim() !== "" : !isNegativeStatus(entry.status));

    const renderStatusInput = () => {
        if (entry.type === "freetext") {
            return (
                <input
                    type="text"
                    placeholder="Enter value..."
                    value={entry.status}
                    onChange={(e) => store.updateHabitStatus(index, e.target.value)}
                    disabled={entry.isReadOnly}
                    className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                        entry.isReadOnly 
                            ? "text-gray-900 font-medium cursor-not-allowed bg-gray-50" 
                            : "text-gray-700 bg-white"
                    }`}
                />
            );
        }

        return (
            <select
                value={entry.status}
                onChange={(e) => store.updateHabitStatus(index, e.target.value)}
                disabled={entry.isReadOnly}
                className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white ${
                    entry.isReadOnly 
                        ? "text-gray-900 font-medium cursor-not-allowed bg-gray-50" 
                        : !isNegativeStatus(entry.status)
                            ? "text-green-800 font-medium" 
                            : "text-gray-700"
                }`}
            >
                {entry.options.length > 0 ? (
                    entry.options.map(option => (
                        <option key={option} value={option}>{option}</option>
                    ))
                ) : (
                    <>
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                    </>
                )}
            </select>
        );
    };

    return (
        <div className={`px-6 py-3 hover:bg-gray-50 transition-colors border-b border-gray-200 ${
            isActive ? 'bg-yellow-50' : ''
        }`}>
            <div 
                className="grid gap-4 items-center" 
                style={{gridTemplateColumns: 'repeat(12, minmax(0, 1fr))'}}
            >
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.habit}
                </div>

                <div className="col-span-2">
                    {renderStatusInput()}
                </div>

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