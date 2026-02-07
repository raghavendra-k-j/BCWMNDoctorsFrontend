import { useState, useMemo } from "react";
import { Triangle, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { LastVisitView } from "./last-visit-data-view";
import { PreviousHistoryView } from "./previous-history-view";
import { type DiagnosisRow } from "../utils/diagnosisbadgehelpers";

interface PreviousVisitsViewProps {
    diagnoses: DiagnosisRow[]; // For Previous History (Left side)
    lastVisitDiagnoses?: DiagnosisRow[]; // For Last Visit (Right side)
    isLoading?: boolean;
}

type ViewMode = 'normal' | 'previous-full' | 'last-full';

export function PreviousVisitsView({ diagnoses, lastVisitDiagnoses, isLoading = false }: PreviousVisitsViewProps) {
    const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
    // const [isFilterOpen, setIsFilterOpen] = useState(false); // Moved to child
    const [currentVisitIndex, setCurrentVisitIndex] = useState(0);
    const [viewMode, setViewMode] = useState<ViewMode>('normal');
    const [isTableCollapsed, setIsTableCollapsed] = useState(false);

    const uniqueDiagnoses = useMemo(() => {
        return Array.from(new Set(diagnoses.map(d => d.diagnosis))).sort();
    }, [diagnoses]);

    // Group diagnoses by visit number (For Previous History)
    const diagnosesGroupedByVisit = useMemo(() => {
        const grouped = new Map<number, DiagnosisRow[]>();

        const filteredDiagnoses = diagnoses.filter(d => {
            if (selectedDiagnoses.length === 0) return true;
            return selectedDiagnoses.includes(d.diagnosis);
        });

        filteredDiagnoses.forEach(diagnosis => {
            const visitNum = diagnosis.visitNumber || 1;
            if (!grouped.has(visitNum)) {
                grouped.set(visitNum, []);
            }
            grouped.get(visitNum)!.push(diagnosis);
        });

        return Array.from(grouped.entries())
            .sort(([a], [b]) => b - a) // Sort by visit number descending
            .map(([visitNum, items]) => ({ visitNum, items }));
    }, [diagnoses, selectedDiagnoses]);

    // Get last visit data
    // If lastVisitDiagnoses is explicitly passed, use it. Otherwise, use data from previous history.
    const lastVisit = useMemo(() => {
        if (lastVisitDiagnoses && lastVisitDiagnoses.length > 0) {
            // Assume all items in lastVisitDiagnoses belong to the same "last" visit
            // We can just take the visit number from the first item
            const visitNum = lastVisitDiagnoses[0].visitNumber || 0;
            return { visitNum, items: lastVisitDiagnoses };
        }
        // Fallback: Use the first group from diagnosesGroupedByVisit
        return diagnosesGroupedByVisit.length > 0 ? diagnosesGroupedByVisit[0] : undefined;
    }, [lastVisitDiagnoses, diagnosesGroupedByVisit]);

    return (
        <>
            {/* Main Container */}
            <div className="bg-white shadow-sm overflow-hidden border border-gray-200">
                {isTableCollapsed ? (
                    // Collapsed State - Only show expand button
                    <div
                        className="text-white px-4 py-2.5 font-semibold text-sm flex items-center gap-2"
                        style={{ backgroundColor: 'var(--appbar-bg)' }}
                    >
                        <button
                            type="button"
                            onClick={() => setIsTableCollapsed(false)}
                            className="text-white hover:text-gray-200 transition-colors"
                            title="Expand Table"
                        >
                            <Triangle className="w-3 h-3 fill-white rotate-90" />
                        </button>
                        <span>Previous History (Collapsed)</span>
                    </div>
                ) : (
                    <>
                        {/* Split View Table */}
                        <div className="overflow-x-auto scrollbar pb-2" style={{ scrollbarWidth: 'auto' }}>
                            <div className="flex min-w-[1200px]">
                                {/* Left Side - Previous History Display */}
                                <PreviousHistoryView
                                    visits={diagnosesGroupedByVisit}
                                    viewMode={viewMode}
                                    onToggleViewMode={() => setViewMode(viewMode === 'previous-full' ? 'normal' : 'previous-full')}
                                    isTableCollapsed={isTableCollapsed}
                                    onToggleCollapse={() => setIsTableCollapsed(!isTableCollapsed)}
                                    uniqueDiagnoses={uniqueDiagnoses}
                                    selectedDiagnoses={selectedDiagnoses}
                                    onSelectedDiagnosesChange={setSelectedDiagnoses}
                                />

                                {/* Right Side - Last Visit */}
                                <LastVisitView
                                    lastVisit={lastVisit}
                                    viewMode={viewMode}
                                    onToggleViewMode={() => setViewMode(viewMode === 'last-full' ? 'normal' : 'last-full')}
                                />
                            </div>
                        </div>

                        {/* Footer - Pagination */}
                        {/* <div className="border-t border-gray-200 px-3 py-2 flex items-center justify-between bg-gray-50">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setCurrentVisitIndex(prev => Math.max(0, prev - 1))}
                                disabled={currentVisitIndex === 0}
                                className="text-gray-600 hover:text-gray-900 h-7 text-xs"
                            >
                                <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                                Previous
                            </Button> */}
                        {/* <div className="text-xs text-gray-700 font-medium">
                                {diagnosesGroupedByVisit.length > 0 ? (
                                    <>
                                        Visit {diagnosesGroupedByVisit[currentVisitIndex]?.visitNum || 1} of {diagnosesGroupedByVisit.length}
                                    </>
                                ) : (
                                    'No visits'
                                )}
                            </div> */}
                        {/* <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setCurrentVisitIndex(prev => Math.min(diagnosesGroupedByVisit.length - 1, prev + 1))}
                                disabled={currentVisitIndex >= diagnosesGroupedByVisit.length - 1}
                                className="text-gray-600 hover:text-gray-900 h-7 text-xs"
                            >
                                Next
                                <ChevronRight className="w-3.5 h-3.5 ml-1" />
                            </Button> */}
                        {/* </div> */}
                    </>
                )}
            </div >
        </>
    );
}
