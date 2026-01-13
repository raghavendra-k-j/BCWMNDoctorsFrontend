import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useDrugAllergiesStore } from "../context";
import { drugAllergiesNamespace } from "../../../../../../i18n/namespaces";
import type { AllergyEntry } from "../store";

interface AllergyRowProps {
    entry: AllergyEntry;
    index: number;
}

export const AllergyRow = observer(({ entry, index }: AllergyRowProps) => {
    const store = useDrugAllergiesStore();
    const { t } = useTranslation(drugAllergiesNamespace);
    const isDisabled = entry.status === "No";

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors border-b border-gray-200">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Allergen Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.allergen}
                </div>

                {/* Status Dropdown */}
                <div className="col-span-2">
                    <select
                        value={entry.status}
                        onChange={(e) => store.updateAllergyStatus(index, e.target.value as "No" | "Yes")}
                        className={`w-full px-2 py-1.5 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-red-500 bg-white ${
                            entry.status === "Yes" ? "bg-red-50 text-red-800" : "bg-gray-50 text-gray-700"
                        }`}
                    >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                    </select>
                </div>

                {/* Notes */}
                <div className="col-span-4">
                    <textarea
                        placeholder={t('placeholders.notes')}
                        value={entry.notes}
                        onChange={(e) => store.updateAllergyNotes(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-red-500"
                        }`}
                    />
                </div>

                {/* Risk - Toggle Button */}
                <div className="col-span-2 flex justify-center">
                    <button
                        onClick={() => store.updateAllergyIsRisk(index, entry.isRisk === "Yes" ? "No" : "Yes")}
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
                <div className="col-span-5">
                    <textarea
                        placeholder={t('placeholders.plan')}
                        value={entry.planOfManagement}
                        onChange={(e) => store.updateAllergyPlanOfManagement(index, e.target.value)}
                        disabled={isDisabled}
                        rows={2}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors resize-none ${
                            isDisabled
                                ? "bg-gray-50 text-gray-400 cursor-not-allowed"
                                : "text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-red-500"
                        }`}
                    />
                </div>
            </div>
        </div>
    );
});