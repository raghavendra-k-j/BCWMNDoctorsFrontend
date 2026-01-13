import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { OverviewContext, useOverviewStore } from "./context";
import { OverviewStore } from "./store";
import { SummaryCard } from "./components/summary";

import { RecordModal as PastHistoryModal } from "../past-history_old/components/recordmodal";
import { RecordModal as SurgicalHistoryModal } from "../surgical-history/components/recordmodal";
import { RecordModal as FamilyHistoryModal } from "../family-history/components/recordmodal";
import { RecordModal as PersonalHistoryModal } from "../personal-history/components/recordmodal";
import { RecordModal as DrugAllergiesModal } from "../drug-allergies/components/recordmodal";

const CurrentMedicationsModal = ({ medications, onClose }: { medications: any[], onClose: () => void }) => {
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscape);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [onClose]);

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[80vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-white px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-gray-800 font-semibold text-lg">Current Medications</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {medications.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">No medications</div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Medicine</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Dose</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Timing</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Frequency</th>
                                    <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Duration</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {medications.map((med, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="py-4 px-6 text-sm text-gray-900 font-medium">{med.medicineName}</td>
                                        <td className="py-4 px-6 text-sm text-gray-600">{med.dose || '-'}</td>
                                        <td className="py-4 px-6 text-sm text-gray-600">{med.medIntakeTiming || '-'}</td>
                                        <td className="py-4 px-6 text-sm text-gray-600">{med.frequency || '-'}</td>
                                        <td className="py-4 px-6 text-sm text-gray-600">{med.duration || '-'}</td>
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

const OverviewContent = observer(() => {
    const store = useOverviewStore();
    
    const [showPastHistoryModal, setShowPastHistoryModal] = useState(false);
    const [showSurgicalHistoryModal, setShowSurgicalHistoryModal] = useState(false);
    const [showFamilyHistoryModal, setShowFamilyHistoryModal] = useState(false);
    const [showPersonalHistoryModal, setShowPersonalHistoryModal] = useState(false);
    const [showMedicationsModal, setShowMedicationsModal] = useState(false);
    const [showAllergiesModal, setShowAllergiesModal] = useState(false);

    // ✅ Format last visit date
    const formatLastVisit = (date: Date | null) => {
        if (!date) return "No visits recorded";
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* ✅ Updated Header with Last Visit */}
            <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Medical History Overview</h1>
                        <p className="text-sm text-gray-600 mt-1">Summary of patient's medical records</p>
                    </div>
                    {/* ✅ Last Visit Date Badge */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
                        <p className="text-xs text-blue-600 font-medium">Last Visit</p>
                        <p className="text-sm text-blue-900 font-semibold">{formatLastVisit(store.lastVisitDate)}</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <SummaryCard data={store.pastHistorySummary} onShowAll={() => setShowPastHistoryModal(true)} />
                    <SummaryCard data={store.surgicalHistorySummary} onShowAll={() => setShowSurgicalHistoryModal(true)} />
                    <SummaryCard data={store.familyHistorySummary} onShowAll={() => setShowFamilyHistoryModal(true)} />
                    <SummaryCard data={store.personalHistorySummary} onShowAll={() => setShowPersonalHistoryModal(true)} />
                    <SummaryCard data={store.medicationsSummary} onShowAll={() => setShowMedicationsModal(true)} />
                    <SummaryCard data={store.allergiesSummary} onShowAll={() => setShowAllergiesModal(true)} />
                </div>

                {store.pastHistoryRecords.length === 0 &&
                 store.surgicalHistoryRecords.length === 0 &&
                 store.familyHistoryRecords.length === 0 &&
                 store.personalHistoryRecords.length === 0 &&
                 store.currentMedications.length === 0 &&
                 store.allergiesRecords.length === 0 && (
                    <div className="text-center py-12">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Medical History</h3>
                        <p className="text-gray-500">Start adding medical records to see an overview here</p>
                    </div>
                )}
            </div>

            {showPastHistoryModal && store.pastHistoryRecords.length > 0 && (
                <PastHistoryModal record={store.pastHistoryRecords[0]} onClose={() => setShowPastHistoryModal(false)} />
            )}
            {showSurgicalHistoryModal && store.surgicalHistoryRecords.length > 0 && (
                <SurgicalHistoryModal record={store.surgicalHistoryRecords[0]} onClose={() => setShowSurgicalHistoryModal(false)} />
            )}
            {showFamilyHistoryModal && store.familyHistoryRecords.length > 0 && (
                <FamilyHistoryModal record={store.familyHistoryRecords[0]} onClose={() => setShowFamilyHistoryModal(false)} />
            )}
            {showPersonalHistoryModal && store.personalHistoryRecords.length > 0 && (
                <PersonalHistoryModal record={store.personalHistoryRecords[0]} onClose={() => setShowPersonalHistoryModal(false)} />
            )}
            {showMedicationsModal && (
                <CurrentMedicationsModal medications={store.currentMedications} onClose={() => setShowMedicationsModal(false)} />
            )}
            {showAllergiesModal && store.allergiesRecords.length > 0 && (
                <DrugAllergiesModal record={store.allergiesRecords[0]} onClose={() => setShowAllergiesModal(false)} />
            )}
        </div>
    );
});

export default function OverviewView() {
    const store = useMemo(() => new OverviewStore(), []);
    const { patientId } = useParams();

    useEffect(() => {
        if (patientId) {
            store.mount(patientId);
        }
    }, [store, patientId]);

    return (
        <OverviewContext.Provider value={store}>
            <OverviewContent />
        </OverviewContext.Provider>
    );
}