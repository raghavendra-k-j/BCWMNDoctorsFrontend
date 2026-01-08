import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { personalHistoryNamespace } from "../../../../../../i18n/namespaces";
import type { SavedPersonalHistory, HabitEntry } from "../store";

interface RecordModalProps {
    record: SavedPersonalHistory | null;
    onClose: () => void;
}

export const RecordModal = ({ record, onClose }: RecordModalProps) => {
    const { t } = useTranslation(personalHistoryNamespace);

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

    const activeHabits: HabitEntry[] = record.habits.filter(h => h.status === "Yes");

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={onClose}
            role="presentation"
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[80vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                {/* Modal Header */}
                <div className="bg-white px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 id="modal-title" className="text-gray-800 font-semibold text-lg">
                        {t('modal.title')} - {record.date.toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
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

                {/* Modal Content - Scrollable Table */}
                <div className="flex-1 overflow-y-auto">
                    {activeHabits.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            {t('modal.noActiveHabits')}
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Personal History</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Status</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Duration</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {activeHabits.map((habit, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="py-4 px-6 text-sm text-gray-900 font-medium">
                                            {habit.habit}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="inline-block px-3 py-1 text-xs font-medium rounded bg-green-100 text-green-700">
                                                Yes
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-600">
                                            {habit.duration || '-'}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-600">
                                            {habit.notes || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};