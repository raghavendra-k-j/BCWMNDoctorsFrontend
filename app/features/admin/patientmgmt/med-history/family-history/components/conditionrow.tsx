import { observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useFamilyHistoryStore } from "../context";
import { familyHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { FamilyConditionEntry } from "../store";

interface ConditionRowProps {
    entry: FamilyConditionEntry;
    index: number;
}

export const ConditionRow = observer(({ entry, index }: ConditionRowProps) => {
    const store = useFamilyHistoryStore();
    const { t } = useTranslation(familyHistoryNamespace);
    const [isMultiSelectOpen, setIsMultiSelectOpen] = useState(false);
    
    // ✅ FIXED: Case-insensitive check for "Multi select" or "Multi Select"
    const isMultiSelect = entry.inputType.toLowerCase() === "multi select";
    
    const isDisabled = Array.isArray(entry.selectedOption)
        ? entry.selectedOption.length === 0
        : (entry.selectedOption === "" || entry.selectedOption === "No");

    const handleSingleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        store.updateConditionOption(index, e.target.value);
    };

    const handleMultiSelectToggle = (option: string) => {
        const currentSelection = Array.isArray(entry.selectedOption) ? entry.selectedOption : [];
        
        if (currentSelection.includes(option)) {
            const newSelection = currentSelection.filter(opt => opt !== option);
            store.updateConditionOption(index, newSelection);
        } else {
            const newSelection = [...currentSelection, option];
            store.updateConditionOption(index, newSelection);
        }
    };

    const getMultiSelectDisplay = () => {
        if (!Array.isArray(entry.selectedOption)) return "Select...";
        if (entry.selectedOption.length === 0) return "Select...";
        if (entry.selectedOption.length === 1) return entry.selectedOption[0];
        return `${entry.selectedOption.length} selected`;
    };

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors border-b border-gray-200">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Condition Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.condition}
                </div>

                {/* Options - Single or Multi Select */}
                <div className="col-span-3">
                    {isMultiSelect ? (
                        // ✅ Multi-Select Dropdown with Checkboxes
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setIsMultiSelectOpen(!isMultiSelectOpen)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] bg-white text-left flex items-center justify-between focus:outline-none focus:ring-1 focus:ring-purple-500"
                            >
                                <span className={Array.isArray(entry.selectedOption) && entry.selectedOption.length === 0 ? "text-gray-400" : "text-gray-900"}>
                                    {getMultiSelectDisplay()}
                                </span>
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {isMultiSelectOpen && (
                                <>
                                    <div 
                                        className="fixed inset-0 z-10" 
                                        onClick={() => setIsMultiSelectOpen(false)}
                                    />
                                    
                                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded shadow-lg max-h-60 overflow-y-auto">
                                        {entry.options
                                            .filter(opt => opt !== "Select" && opt !== "")
                                            .map(option => {
                                                const isSelected = Array.isArray(entry.selectedOption) && 
                                                                 entry.selectedOption.includes(option);
                                                
                                                return (
                                                    <label
                                                        key={option}
                                                        className="flex items-center gap-2 px-3 py-2 hover:bg-purple-50 cursor-pointer text-[13px]"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => handleMultiSelectToggle(option)}
                                                            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                                        />
                                                        <span className="text-gray-900">{option}</span>
                                                    </label>
                                                );
                                            })}
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        // ✅ Single-Select Dropdown
                        <select
                            value={Array.isArray(entry.selectedOption) ? "" : entry.selectedOption}
                            onChange={handleSingleSelectChange}
                            className={`w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white ${
                                entry.selectedOption === "" ? "text-gray-400" : "text-gray-900"
                            }`}
                        >
                            <option value="" disabled>Select...</option>
                            {entry.options.map(option => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Notes */}
                <div className="col-span-4">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateConditionNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
                        }`}
                    />
                </div>

                {/* Risk Button */}
                <div className="col-span-2 flex justify-center">
                    <button
                        onClick={() => store.updateConditionIsRisk(index, entry.isRisk === "Yes" ? "No" : "Yes")}
                        disabled={isDisabled}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                            isDisabled
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : entry.isRisk === "Yes"
                                ? "bg-red-100 text-red-700 border border-red-300"
                                : "bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200"
                        }`}
                    >
                        {entry.isRisk}
                    </button>
                </div>

                {/* Plan of Management */}
                <div className="col-span-4">
                    <textarea
                        placeholder={t('placeholders.plan')}
                        value={entry.planOfManagement}
                        onChange={(e) => store.updateConditionPlanOfManagement(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});