import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { OverviewContext, useOverviewStore } from "./context";
import { OverviewStore } from "./store";
import { SummaryCard } from "./components/summary";

// ✅ Simple Modal Component to show full list
interface DetailModalProps {
    title: string;
    items: Array<{
        name: string;
        details: string;
        hasRisk: boolean;
    }>;
    onClose: () => void;
}

const DetailModal = ({ title, items, onClose }: DetailModalProps) => {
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
                className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="bg-white px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="text-gray-800 font-semibold text-lg">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {items.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">No records</div>
                    ) : (
                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div 
                                    key={index} 
                                    className={`p-4 rounded-lg border ${
                                        item.hasRisk 
                                            ? 'bg-red-50 border-red-200' 
                                            : 'bg-gray-50 border-gray-200'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        {item.hasRisk && (
                                            <span className="text-red-600 text-xl">⚠️</span>
                                        )}
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                                            {item.details && (
                                                <p className="text-sm text-gray-600 mt-1">{item.details}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const OverviewContent = observer(() => {
    const store = useOverviewStore();
    
    const [modalState, setModalState] = useState<{
        isOpen: boolean;
        title: string;
        items: Array<{ name: string; details: string; hasRisk: boolean }>;
    }>({
        isOpen: false,
        title: "",
        items: []
    });

    // ✅ Format last visit date
    const formatLastVisit = (date: Date | null) => {
        if (!date) return "No visits recorded";
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // ✅ Check if there's any data
    const hasAnyData = 
        store.pastHistoryData.length > 0 ||
        store.surgicalHistoryData.length > 0 ||
        store.familyHistoryData.length > 0 ||
        store.personalHistoryData.length > 0 ||
        store.currentMedications.length > 0 ||
        store.allergyData.length > 0;

    // ✅ Modal handlers
    const handleShowPastHistory = () => {
        const items = store.pastHistoryData
            .filter(item => {
                const option = item.meddSelectedOption?.toLowerCase();
                return option && option !== "" && option !== "no";
            })
            .map(item => {
                const masterItem = store.pastHistoryMasterData.find(
                    m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
                );
                const name = masterItem?.name || "Unknown";
                const option = item.meddSelectedOption || "";
                const details = `${option !== "yes" && option !== "Yes" ? `Type: ${option}, ` : ""}Since: ${item.meddSince || "N/A"}, Notes: ${item.meddNotes || "None"}`;
                
                return {
                    name,
                    details,
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Past History - All Records",
            items
        });
    };

    const handleShowSurgicalHistory = () => {
        const items = store.surgicalHistoryData
            .filter(item => {
                const option = item.meddSelectedOption?.toLowerCase();
                return option && option !== "" && option !== "no";
            })
            .map(item => {
                const masterItem = store.surgicalHistoryMasterData.find(
                    m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
                );
                const name = masterItem?.name || "Unknown";
                const option = item.meddSelectedOption || "";
                const details = `${option !== "yes" && option !== "Yes" ? `Type: ${option}, ` : ""}Since: ${item.meddSince || "N/A"}, Notes: ${item.meddNotes || "None"}`;
                
                return {
                    name,
                    details,
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Surgical History - All Records",
            items
        });
    };

    const handleShowFamilyHistory = () => {
        const items = store.familyHistoryData
            .filter(item => {
                const option = item.meddSelectedOption?.toLowerCase();
                return option && option !== "" && option !== "no";
            })
            .map(item => {
                const masterItem = store.familyHistoryMasterData.find(
                    m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
                );
                const name = masterItem?.name || "Unknown";
                const members = item.meddSelectedOption || "";
                const details = `Family members: ${members}, Notes: ${item.meddNotes || "None"}`;
                
                return {
                    name,
                    details,
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Family History - All Records",
            items
        });
    };

    const handleShowPersonalHistory = () => {
        const items = store.personalHistoryData
            .filter(item => item.meddSelectedOption?.toLowerCase() === "yes")
            .map(item => {
                const masterItem = store.personalHistoryMasterData.find(
                    m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
                );
                const name = masterItem?.name || "Unknown";
                const details = `Duration: ${item.meddSince || "N/A"}, Notes: ${item.meddNotes || "None"}`;
                
                return {
                    name,
                    details,
                    hasRisk: false
                };
            });

        setModalState({
            isOpen: true,
            title: "Personal History - All Records",
            items
        });
    };

    const handleShowMedications = () => {
        const items = store.currentMedications.map(med => ({
            name: med.medicineName,
            details: `Dose: ${med.dose || "N/A"}, Timing: ${med.medIntakeTiming || "N/A"}, Frequency: ${med.frequency || "N/A"}, Duration: ${med.duration || "N/A"}`,
            hasRisk: false
        }));

        setModalState({
            isOpen: true,
            title: "Current Medications - All Records",
            items
        });
    };

    const handleShowAllergies = () => {
        const items = store.allergyData
            .filter(item => item.meddSelectedOption?.toLowerCase() === "yes")
            .map(item => {
                const masterItem = store.allergyMasterData.find(
                    m => m.medicalHistoryMasterId === item.medicalHistoryMasterId
                );
                const name = masterItem?.name || "Unknown";
                const details = `Notes: ${item.meddNotes || "None"}, Plan: ${item.meddPlanOfManagement || "None"}`;
                
                return {
                    name,
                    details,
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Drug Allergies - All Records",
            items
        });
    };

    const closeModal = () => {
        setModalState({
            isOpen: false,
            title: "",
            items: []
        });
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header with Last Visit */}
            <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Medical History Overview</h1>
                        <p className="text-sm text-gray-600 mt-1">Summary of patient's medical records</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
                        <p className="text-xs text-blue-600 font-medium">Last Visit</p>
                        <p className="text-sm text-blue-900 font-semibold">{formatLastVisit(store.lastVisitDate)}</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-6">
                {store.isLoading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        <p className="text-gray-500 mt-2">Loading medical history...</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <SummaryCard data={store.pastHistorySummary} onShowAll={handleShowPastHistory} />
                            <SummaryCard data={store.surgicalHistorySummary} onShowAll={handleShowSurgicalHistory} />
                            <SummaryCard data={store.familyHistorySummary} onShowAll={handleShowFamilyHistory} />
                            <SummaryCard data={store.personalHistorySummary} onShowAll={handleShowPersonalHistory} />
                            <SummaryCard data={store.medicationsSummary} onShowAll={handleShowMedications} />
                            <SummaryCard data={store.allergiesSummary} onShowAll={handleShowAllergies} />
                        </div>

                        {!hasAnyData && (
                            <div className="text-center py-12">
                                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Medical History</h3>
                                <p className="text-gray-500">Start adding medical records to see an overview here</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ✅ Modal */}
            {modalState.isOpen && (
                <DetailModal
                    title={modalState.title}
                    items={modalState.items}
                    onClose={closeModal}
                />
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