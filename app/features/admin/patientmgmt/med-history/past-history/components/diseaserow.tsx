
// Component: Individual disease row

import { observer } from "mobx-react-lite";
import { usePastHistoryStore } from "../context";

import type { DiseaseEntry } from "../store";

interface DiseaseRowProps {
    entry: DiseaseEntry;
    index: number;
}

export const DiseaseRow = observer(({ entry, index }: DiseaseRowProps) => {
    const store = usePastHistoryStore();
    const isDisabled = entry.status !== "Yes";

    return (
        <div className="px-6 py-2 hover:bg-gray-50 transition-colors">
            <div 
                className="grid gap-3 items-center" 
                style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
            >
                {/* Disease Name */}
                <div className="col-span-3 font-bold text-[13px] text-gray-900">
                    {entry.disease}
                </div>

                {/* Status */}
                <div className="col-span-2">
                    <select
                        value={entry.status || ""}
                        onChange={(e) => store.updateDiseaseStatus(index, e.target.value as "Yes" | "No")}
                        className={`w-full px-1.5 py-1 border border-gray-200 rounded text-[13px] focus:outline-none focus:ring-1 focus:ring-teal-500 ${
                            entry.status === "Yes" ? "bg-green-50 text-green-800" :
                            entry.status === "No" ? "bg-gray-50 text-gray-700" : "bg-white text-gray-500"
                        }`}
                    >
                        <option value="">-</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                    </select>
                </div>

                {/* Since */}
                <div className="col-span-2">
                    <input
                        type="text"
                        placeholder="e.g. 2020"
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
                    <input
                        type="text"
                        placeholder="Notes..."
                        value={entry.notes}
                        onChange={(e) => store.updateDiseaseNotes(index, e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                </div>

                {/* Is Risk */}
<div className="col-span-2">
    <div className="flex items-center gap-3 h-full">
        {/* Yes Option */}
        <label className="flex items-center gap-1 cursor-pointer">
            <input
                type="checkbox"
                checked={entry.isRisk === "Yes"}
                onChange={(e) => store.updateDiseaseIsRisk(index, e.target.checked ? "Yes" : null)}
                disabled={isDisabled}
                className={`w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500 ${
                    isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                }`}
            />
            <span className={`text-[13px] ${
                isDisabled ? "text-gray-400" : 
                entry.isRisk === "Yes" ? "text-red-600 font-medium" : "text-gray-700"
            }`}>
                Yes
            </span>
        </label>

        {/* No Option */}
        <label className="flex items-center gap-1 cursor-pointer">
            <input
                type="checkbox"
                checked={entry.isRisk === "No"}
                onChange={(e) => store.updateDiseaseIsRisk(index, e.target.checked ? "No" : null)}
                disabled={isDisabled}
                className={`w-4 h-4 rounded border-gray-300 text-gray-600 focus:ring-gray-500 ${
                    isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                }`}
            />
            <span className={`text-[13px] ${
                isDisabled ? "text-gray-400" : 
                entry.isRisk === "No" ? "text-gray-700 font-medium" : "text-gray-600"
            }`}>
                No
            </span>
        </label>
    </div>
</div>

                {/* Plan of Management */}
                <div className="col-span-4">
                    <input
                        type="text"
                        placeholder="Plan of management..."
                        value={entry.planOfManagement}
                        onChange={(e) => store.updateDiseasePlanOfManagement(index, e.target.value)}
                        disabled={isDisabled}
                        className={`w-full px-2 py-1 border border-gray-200 rounded text-[13px] transition-colors ${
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