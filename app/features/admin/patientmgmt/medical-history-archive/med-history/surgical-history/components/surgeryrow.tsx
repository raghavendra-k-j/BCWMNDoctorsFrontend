import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useSurgicalHistoryStore } from "../context";
import { surgicalHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { SurgeryEntry } from "../store";

interface SurgeryRowProps {
    entry: SurgeryEntry;
    index: number;
}

export const SurgeryRow = observer(({ entry, index }: SurgeryRowProps) => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    
    const isDisabled = (() => {
        if (Array.isArray(entry.selectedOption)) {
            return entry.selectedOption.length === 0;
        }
        const value = (entry.selectedOption as string).toLowerCase();
        return value === "" || value === "no";
    })();

    const isActive = !isDisabled;

    const handleMultiSelectToggle = (option: string) => {
        const currentSelection = entry.selectedOption as string[];
        const newSelection = currentSelection.includes(option)
            ? currentSelection.filter(o => o !== option)
            : [...currentSelection, option];
        store.updateSurgeryOption(index, newSelection);
    };

    return (
        <div className={`px-6 py-3 hover:bg-gray-50 transition-colors border-b border-gray-200 ${
            isActive ? 'bg-yellow-50' : ''
        }`}>
            <div 
                className="grid gap-4 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Surgery Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.surgery}
                </div>

                {/* Dynamic Input Based on Type */}
                <div className="col-span-3">
                    {entry.type === "single" && (
                        <select
                            value={entry.selectedOption as string}
                            onChange={(e) => store.updateSurgeryOption(index, e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                            {entry.options.map(option => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    )}

                    {entry.type === "multi" && (
                        <div className="flex flex-col gap-1">
                            {entry.options.map(option => {
                                const isChecked = (entry.selectedOption as string[]).includes(option);
                                return (
                                    <label key={option} className="flex items-center gap-2 text-[13px] cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => handleMultiSelectToggle(option)}
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <span className="text-gray-700">{option}</span>
                                    </label>
                                );
                            })}
                        </div>
                    )}

                    {entry.type === "text" && (
                        <input
                            type="text"
                            value={entry.selectedOption as string}
                            onChange={(e) => store.updateSurgeryOption(index, e.target.value)}
                            placeholder="Enter value..."
                            className="w-full px-3 py-2 border border-gray-300 rounded text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        />
                    )}
                </div>

                {/* Notes */}
                <div className="col-span-3">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateSurgeryNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] transition-colors resize-none bg-white ${
                            isDisabled
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        }`}
                    />
                </div>

                {/* Risk - Toggle Button */}
                <div className="col-span-2 flex justify-center">
                    <button
                        onClick={() => store.updateSurgeryRisk(index, entry.risk === "Yes" ? "No" : "Yes")}
                        disabled={isDisabled}
                        className={`px-4 py-2 rounded text-xs font-medium transition-colors ${
                            isDisabled
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : entry.risk === "Yes"
                                ? "bg-red-100 text-red-700 border border-red-300"
                                : "bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200"
                        }`}
                    >
                        {entry.risk}
                    </button>
                </div>

                {/* Plan of Management */}
                <div className="col-span-5">
                    <textarea
                        placeholder={t('placeholders.plan')}
                        value={entry.planOfManagement}
                        onChange={(e) => store.updateSurgeryPlanOfManagement(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-3 py-2 border border-gray-300 rounded text-[13px] transition-colors resize-none bg-white ${
                            isDisabled
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});