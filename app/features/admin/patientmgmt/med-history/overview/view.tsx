import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { OverviewContext, useOverviewStore } from "./context";
import { OverviewStore } from "./store";
import { SummaryCard } from "./components/summary";

// ✅ Enhanced Modal Component with table layout matching Past History Record design
interface DetailModalProps {
    title: string;
    type: 'past' | 'surgical' | 'family' | 'personal' | 'medications' | 'allergies';
    items: Array<{
        name: string;
        option?: string;
        since?: string;
        notes?: string;
        hasRisk: boolean;
        pom?: string;
        // For medications
        dose?: string;
        timing?: string;
        frequency?: string;
        duration?: string;
    }>;
    onClose: () => void;
}

const DetailModal = ({ title, type, items, onClose }: DetailModalProps) => {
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

    // Define columns based on type
    const getColumns = () => {
        switch (type) {
            case 'past':
            case 'surgical':
                return ['Name', 'Options', 'Since', 'Notes', 'Risk', 'POM'];
            case 'family':
                return ['Name', 'Family Members', 'Notes', 'Risk'];
            case 'personal':
                return ['Name', 'Duration', 'Notes'];
            case 'medications':
                return ['Medicine Name', 'Dose', 'Timing', 'Frequency', 'Duration'];
            case 'allergies':
                return ['Name', 'Notes', 'Plan of Management', 'Risk'];
            default:
                return [];
        }
    };

    const columns = getColumns();

    return (
        <div 
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[85vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - matching the Past History Record style */}
                <div className="bg-gray-50 px-6 py-3 border-b border-gray-300 flex items-center justify-between">
                    <h3 className="text-gray-900 font-semibold text-base">{title}</h3>
                    <button 
                        onClick={onClose} 
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Close"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                {/* Table Content */}
                <div className="flex-1 overflow-auto">
                    {items.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No records</div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    {columns.map((col, idx) => (
                                        <th 
                                            key={idx}
                                            className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b border-gray-300"
                                        >
                                            {col}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {items.map((item, index) => (
                                    <tr 
                                        key={index}
                                        className="hover:bg-gray-50"
                                    >
                                        {type === 'past' || type === 'surgical' ? (
                                            <>
                                                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.option || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.since || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.notes || '-'}</td>
                                                <td className="px-4 py-3">
                                                    {item.hasRisk ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                            Yes
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.pom || '-'}</td>
                                            </>
                                        ) : type === 'family' ? (
                                            <>
                                                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.option || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.notes || '-'}</td>
                                                <td className="px-4 py-3">
                                                    {item.hasRisk ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                            Yes
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </>
                                        ) : type === 'personal' ? (
                                            <>
                                                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.since || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.notes || '-'}</td>
                                            </>
                                        ) : type === 'medications' ? (
                                            <>
                                                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.dose || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.timing || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.frequency || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.duration || '-'}</td>
                                            </>
                                        ) : type === 'allergies' ? (
                                            <>
                                                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.notes || '-'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-700">{item.pom || '-'}</td>
                                                <td className="px-4 py-3">
                                                    {item.hasRisk ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                            Yes
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">-</span>
                                                    )}
                                                </td>
                                            </>
                                        ) : null}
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
    
    const [modalState, setModalState] = useState<{
        isOpen: boolean;
        title: string;
        type: 'past' | 'surgical' | 'family' | 'personal' | 'medications' | 'allergies';
        items: Array<{
            name: string;
            option?: string;
            since?: string;
            notes?: string;
            hasRisk: boolean;
            pom?: string;
            dose?: string;
            timing?: string;
            frequency?: string;
            duration?: string;
        }>;
    }>({
        isOpen: false,
        title: "",
        type: 'past',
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

    // ✅ Updated Modal handlers with structured data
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
                
                return {
                    name: masterItem?.name || "Unknown",
                    option: item.meddSelectedOption || "",
                    since: item.meddSince || "",
                    notes: item.meddNotes || "",
                    hasRisk: item.meddIsRisk || false,
                    pom: item.meddPlanOfManagement || ""
                };
            });

        setModalState({
            isOpen: true,
            title: "Past History - All Records",
            type: 'past',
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
                
                return {
                    name: masterItem?.name || "Unknown",
                    option: item.meddSelectedOption || "",
                    since: item.meddSince || "",
                    notes: item.meddNotes || "",
                    hasRisk: item.meddIsRisk || false,
                    pom: item.meddPlanOfManagement || ""
                };
            });

        setModalState({
            isOpen: true,
            title: "Surgical History - All Records",
            type: 'surgical',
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
                
                return {
                    name: masterItem?.name || "Unknown",
                    option: item.meddSelectedOption || "", // Family members
                    notes: item.meddNotes || "",
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Family History - All Records",
            type: 'family',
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
                
                return {
                    name: masterItem?.name || "Unknown",
                    since: item.meddSince || "",
                    notes: item.meddNotes || "",
                    hasRisk: false
                };
            });

        setModalState({
            isOpen: true,
            title: "Personal History - All Records",
            type: 'personal',
            items
        });
    };

    const handleShowMedications = () => {
        const items = store.currentMedications.map(med => ({
            name: med.medicineName,
            dose: med.dose || "",
            timing: med.medIntakeTiming || "",
            frequency: med.frequency || "",
            duration: med.duration || "",
            hasRisk: false
        }));

        setModalState({
            isOpen: true,
            title: "Current Medications - All Records",
            type: 'medications',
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
                
                return {
                    name: masterItem?.name || "Unknown",
                    notes: item.meddNotes || "",
                    pom: item.meddPlanOfManagement || "",
                    hasRisk: item.meddIsRisk || false
                };
            });

        setModalState({
            isOpen: true,
            title: "Drug Allergies - All Records",
            type: 'allergies',
            items
        });
    };

    const closeModal = () => {
        setModalState({
            isOpen: false,
            title: "",
            type: 'past',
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

            {/* ✅ Enhanced Modal */}
            {modalState.isOpen && (
                <DetailModal
                    title={modalState.title}
                    type={modalState.type}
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