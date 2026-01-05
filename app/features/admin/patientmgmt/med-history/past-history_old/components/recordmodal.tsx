// src/components/past-history/components/recordmodal.tsx
import { useEffect } from "react";
import type { SavedPastHistory, DiseaseEntry } from "../store";

interface RecordModalProps {
    record: SavedPastHistory | null;
    onClose: () => void;
}

export const RecordModal = ({ record, onClose }: RecordModalProps) => {
    // Escape key handler
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (record) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [record, onClose]);

    if (!record) return null;

    const activeDiseases: DiseaseEntry[] = record.diseases.filter(d => d.status === "Yes");
    const diseaseNames = activeDiseases.map(d => d.disease).join(", ");

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={onClose}
            role="presentation"
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-6xl w-full overflow-hidden"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                {/* Modal Header */}
                <div className="bg-white px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 id="modal-title" className="text-gray-800 font-semibold text-base">
                        Past History - {record.date.toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: '2-digit'
                        })}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Close modal"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                    {activeDiseases.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            No active diseases recorded
                        </div>
                    ) : (
                        <div>
                            {/* Table - Now with ALL columns */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-200">
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Disease</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Status</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Since</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Notes</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Is Risk</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 uppercase">Plan of Management</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeDiseases.map((disease, index) => (
                                            <tr key={index} className="border-b border-gray-100">
                                                {/* Disease */}
                                                <td className="py-3 px-4 text-sm text-gray-800 font-medium">
                                                    {disease.disease}
                                                </td>

                                                {/* Status */}
                                                <td className="py-3 px-4">
                                                    <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                                                        Yes
                                                    </span>
                                                </td>

                                                {/* Since */}
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {disease.since || '-'}
                                                </td>

                                                {/* Notes */}
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {disease.notes || '-'}
                                                </td>

                                                {/* Is Risk */}
                                                <td className="py-3 px-4">
                                                    {disease.isRisk ? (
                                                        <span className={`inline-block px-3 py-1 text-xs font-medium rounded ${
                                                            disease.isRisk === "Yes" 
                                                                ? "bg-red-100 text-red-700" 
                                                                : "bg-gray-100 text-gray-700"
                                                        }`}>
                                                            {disease.isRisk}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>

                                                {/* Plan of Management */}
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {disease.planOfManagement || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Active Conditions Summary */}
                            <div className="mt-6 bg-green-50 border border-green-200 rounded p-4">
                                <div className="flex items-start gap-2">
                                    <span className="text-sm font-semibold text-green-800">
                                        ACTIVE CONDITIONS:
                                    </span>
                                    <span className="text-sm text-green-700">
                                        {diseaseNames}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};