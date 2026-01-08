import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usePastHistoryStore } from "../context";
import { pastHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { DiseaseEntry } from "../store";
import diseasesData from "../diseases.json";

interface DiseaseRowProps {
    entry: DiseaseEntry;
    index: number;
}

export const DiseaseRow = observer(({ entry, index }: DiseaseRowProps) => {
    const store = usePastHistoryStore();
    const { t } = useTranslation(pastHistoryNamespace);
    const isDisabled = entry.selectedOption === "" || entry.selectedOption === "No";
    // Get options for this disease
    const diseaseData = diseasesData.diseases.find(d => d.name === entry.disease);
    const options = diseaseData?.options || [];

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors border-b border-gray-200">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Disease Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.disease}
                </div>

                {/* Options Dropdown */}
                <div className="col-span-2">
                    <select
                        value={entry.selectedOption}
                        onChange={(e) => store.updateDiseaseOption(index, e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
                    >
                        {options.map(option => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </div>

                {/* Since */}
                <div className="col-span-2">
                    <input
                        type="text"
                        placeholder={t('placeholders.since')}
                        value={entry.since}
                        onChange={(e) => store.updateDiseaseSince(index, e.target.value)}
                        disabled={isDisabled}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        }`}
                    />
                </div>

                {/* Notes */}
                <div className="col-span-3">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateDiseaseNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        }`}
                    />
                </div>

                {/* Risk - Toggle Button */}
                <div className="col-span-2 flex justify-center">
                    <button
                        onClick={() => store.updateDiseaseIsRisk(index, entry.isRisk === "Yes" ? "No" : "Yes")}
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
                        onChange={(e) => store.updateDiseasePlanOfManagement(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});