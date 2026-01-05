

import { observer } from "mobx-react-lite";
import { usePastHistoryStore } from "../context";
import type { SavedPastHistory } from "../store";


interface RecordsListProps {
    onViewRecord: (record: SavedPastHistory) => void;
}

export const RecordsList = observer(({ onViewRecord }: RecordsListProps) => {
    const store = usePastHistoryStore();

    if (store.savedRecords.length === 0) {
        return (
            <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-500 text-lg">No past history records to display</p>
                <p className="text-gray-400 text-sm mt-2">Add records using the ADD tab</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Timeline Header */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                    </svg>
                    <span className="font-bold text-orange-900 text-sm">PAST HISTORY TIMELINE</span>
                </div>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded">
                    {store.savedRecords.length} {store.savedRecords.length === 1 ? 'record' : 'records'}
                </span>
            </div>

            {/* Single Box for All Records */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
                {/* Table Header */}
                <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
                    <div className="grid grid-cols-12 gap-4 font-semibold text-[11px] text-gray-600 uppercase">
                        <div className="col-span-2">Date</div>
                        <div className="col-span-8">Past History Complications</div>
                        <div className="col-span-2">Actions</div>
                    </div>
                </div>

                {/* All Records in Single Container */}
                <div className="divide-y divide-gray-200">
                    {store.savedRecords.map((record) => {
                        const activeDiseases = record.diseases.filter(d => d.status === "Yes");
                        const complications = activeDiseases.map(d => d.disease).join(", ");

                        return (
                            <div key={record.id}>
                                <div className="px-4 py-3 hover:bg-gray-50">
                                    <div className="grid grid-cols-12 gap-4 items-center">
                                        <div className="col-span-2">
                                            <div className="text-[13px] font-medium text-gray-900">
                                                {record.date.toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: '2-digit'
                                                })}
                                            </div>
                                        </div>
                                        <div className="col-span-8">
                                            <div className="text-[13px] text-gray-700">
                                                {complications || "No complications recorded"}
                                            </div>
                                        </div>
                                        <div className="col-span-2">
                                            <button
                                                onClick={() => onViewRecord(record)}
                                                className="flex items-center gap-1 text-teal-600 hover:text-teal-700 text-[13px] font-medium"
                                            >
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                                                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                                                </svg>
                                                View
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
});