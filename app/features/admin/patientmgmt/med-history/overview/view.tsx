import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { observer } from "mobx-react-lite";
import { OverviewContext, useOverviewStore } from "./context";
import { OverviewStore } from "./store";
import { SummaryCard } from "./components/summary";

// ✅ Modal Component (unchanged)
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

    const formatLastVisit = (date: Date | null) => {
        if (!date) return "No visits recorded";
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const hasAnyData = store.overviewData !== null && (
        store.overviewData.pastHistory.count > 0 ||
        store.overviewData.surgicalHistory.count > 0 ||
        store.overviewData.familyHistory.count > 0 ||
        store.overviewData.personalHistory.count > 0 ||
        store.overviewData.currentMedications.count > 0 ||
        store.overviewData.drugAllergies.count > 0
    );

    // ✅ Enhanced modal handlers that load detailed data first
    const handleShowPastHistory = async () => {
        await store.loadDetailedPastHistory();
        setModalState({
            isOpen: true,
            title: "Past History - All Records",
            type: 'past',
            items: store.getPastHistoryItems()
        });
    };

    const handleShowSurgicalHistory = async () => {
        await store.loadDetailedSurgicalHistory();
        setModalState({
            isOpen: true,
            title: "Surgical History - All Records",
            type: 'surgical',
            items: store.getSurgicalHistoryItems()
        });
    };

    const handleShowFamilyHistory = async () => {
        await store.loadDetailedFamilyHistory();
        setModalState({
            isOpen: true,
            title: "Family History - All Records",
            type: 'family',
            items: store.getFamilyHistoryItems()
        });
    };

    const handleShowPersonalHistory = async () => {
        await store.loadDetailedPersonalHistory();
        setModalState({
            isOpen: true,
            title: "Personal History - All Records",
            type: 'personal',
            items: store.getPersonalHistoryItems()
        });
    };

    const handleShowMedications = async () => {
        await store.loadDetailedMedications();
        setModalState({
            isOpen: true,
            title: "Current Medications - All Records",
            type: 'medications',
            items: store.getMedicationItems()
        });
    };

    const handleShowAllergies = async () => {
        await store.loadDetailedAllergies();
        setModalState({
            isOpen: true,
            title: "Drug Allergies - All Records",
            type: 'allergies',
            items: store.getAllergyItems()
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
                ) : store.loadError ? (
                    <div className="text-center py-12">
                        <svg className="w-16 h-16 mx-auto text-red-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Data</h3>
                        <p className="text-gray-500">{store.loadError}</p>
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