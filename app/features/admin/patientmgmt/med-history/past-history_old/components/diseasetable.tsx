
// Component: Disease table with all disease rows

import { observer } from "mobx-react-lite";
import { usePastHistoryStore } from "../context";
import { DiseaseRow } from "./diseaserow";
import { getStickyTop } from "../constants";

interface DiseaseTableProps {
    onSave: () => void;
}

export const DiseaseTable = observer(({ onSave }: DiseaseTableProps) => {
    const store = usePastHistoryStore();
    const activeCount = store.diseases.filter(d => d.status === "Yes").length;

    return (
        <div>
            {/* Table Header */}
            <div 
                className="sticky z-10 bg-yellow-50 border-b border-gray-200 px-6 py-3 flex items-center justify-between"
                style={getStickyTop('TABLE_HEADER')}
            >
                <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-gray-800 text-sm">PAST HISTORY</span>
                    {activeCount > 0 && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded">
                            {activeCount} active
                        </span>
                    )}
                </div>
                <button
                    onClick={onSave}
                    disabled={store.isSaving || activeCount === 0}
                    className={`px-6 py-1.5 rounded font-medium transition-colors flex items-center gap-2 text-sm ${
                        store.isSaving || activeCount === 0
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-teal-500 hover:bg-teal-600 text-white"
                    }`}
                >
                    {store.isSaving ? "Saving..." : "SAVE"}
                </button>
            </div>

            {/* Column Headers */}
            <div 
                className="sticky z-10 bg-gray-50 border-b border-gray-200 px-6 py-2"
                style={getStickyTop('COLUMN_HEADER')}
            >
                <div 
                    className="grid gap-3 font-semibold text-[11px] text-gray-600 uppercase" 
                    style={{gridTemplateColumns: 'repeat(16, minmax(0, 1fr))'}}
                >
                    <div className="col-span-3">Disease</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-2">Since</div>
                    <div className="col-span-3">Notes</div>
                    <div className="col-span-2">Is Risk</div>
                    <div className="col-span-4">Plan of Management</div>
                </div>
            </div>

            {/* Disease Rows */}
            <div className="divide-y divide-gray-200">
                {store.diseases.map((entry, index) => (
                    <DiseaseRow key={entry.disease} entry={entry} index={index} />
                ))}
            </div>

            {/* Add Custom Disease */}
            <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                <div className="flex gap-2 items-start">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Add disease..."
                            value={store.newDiseaseName}
                            onChange={(e) => store.setNewDiseaseName(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    store.addCustomDisease();
                                }
                            }}
                            className={`w-full px-3 py-1.5 border rounded text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 ${
                                store.duplicateError
                                    ? "border-red-300 focus:ring-red-500"
                                    : "border-gray-200 focus:ring-teal-500"
                            }`}
                        />
                        {store.duplicateError && (
                            <p className="text-red-600 text-xs mt-1">{store.duplicateError}</p>
                        )}
                    </div>
                    <button
                        onClick={() => store.addCustomDisease()}
                        disabled={!store.newDiseaseName.trim()}
                        className={`px-4 py-1.5 rounded font-medium text-[13px] transition-colors ${
                            !store.newDiseaseName.trim()
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                : "bg-orange-400 hover:bg-orange-500 text-white"
                        }`}
                    >
                        Add
                    </button>
                </div>
            </div>
        </div>
    );
});