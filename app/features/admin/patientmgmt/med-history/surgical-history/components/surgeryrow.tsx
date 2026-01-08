import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useSurgicalHistoryStore } from "../context";
import { surgicalHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { SurgeryEntry } from "../store";
import surgeriesData from "../surgeries.json";

interface SurgeryRowProps {
    entry: SurgeryEntry;
    index: number;
}

export const SurgeryRow = observer(({ entry, index }: SurgeryRowProps) => {
    const store = useSurgicalHistoryStore();
    const { t } = useTranslation(surgicalHistoryNamespace);
    const isDisabled = entry.selectedOption === "No";

    // Get options for this surgery
    const surgeryData = surgeriesData.surgeries.find(s => s.name === entry.surgery);
    const options = surgeryData?.options || [];

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors border-b border-gray-200">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Surgery Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.surgery}
                </div>

                {/* Options Dropdown */}
                <div className="col-span-3">
                    <select
                        value={entry.selectedOption}
                        onChange={(e) => store.updateSurgeryOption(index, e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                    >
                        {options.map(option => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </div>

                {/* Notes */}
                <div className="col-span-3">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateSurgeryNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        }`}
                    />
                </div>

                {/* Risk - Toggle Button */}
                <div className="col-span-2 flex justify-center">
                    <button
                        onClick={() => store.updateSurgeryRisk(index, entry.risk === "Yes" ? "No" : "Yes")}
                        disabled={isDisabled}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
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
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});