import { useState, useMemo } from "react";
import { cn } from "@/ui/utils/cn";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ChevronDown, Triangle, Filter } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";

interface DiagnosisRow {
    id: string;
    diagnosis: string;
    icd?: string;
    status: string;
    plan?: string;
    notes?: string;
    action?: string;
    visitNumber?: number;
}

interface PreviousVisitsViewProps {
    diagnoses: DiagnosisRow[];
    isLoading?: boolean;
}

type ViewMode = 'normal' | 'previous-full' | 'last-full';

export function PreviousVisitsView({ diagnoses, isLoading = false }: PreviousVisitsViewProps) {
    const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [currentVisitIndex, setCurrentVisitIndex] = useState(0);
    const [viewMode, setViewMode] = useState<ViewMode>('normal');
    const [isTableCollapsed, setIsTableCollapsed] = useState(false);

    const uniqueDiagnoses = useMemo(() => {
        return Array.from(new Set(diagnoses.map(d => d.diagnosis))).sort();
    }, [diagnoses]);

    // Group diagnoses by visit number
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
    const lastVisit = diagnosesGroupedByVisit[0];

    const getStatusBadgeClass = (status: string) => {
        if (status === 'CLINICAL') {
            return "bg-blue-50 text-blue-600 border-blue-200";
        } else if (status === 'CONFIRMED') {
            return "bg-green-50 text-green-600 border-green-200";
        }
        return "bg-gray-50 text-gray-700 border-gray-200";
    };

    const getActionStatusBadgeClass = (action?: string) => {
        const status = action || "active";
        if (status === "maintain" || status === "active") {
            return "bg-green-50 text-green-600 border-green-200";
        } else if (status === "resolved") {
            return "bg-blue-50 text-blue-700 border-blue-200";
        }
        return "bg-gray-50 text-gray-700 border-gray-200";
    };

    const getActionStatusLabel = (action?: string) => {
        const status = action || "active";
        if (status === "maintain" || status === "active") return "Active";
        if (status === "resolved") return "Resolved";
        if (status === "ruled_out") return "Ruled Out";
        return "Active";
    };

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
                                {viewMode !== 'last-full' && (
                                    <div
                                        className={cn(
                                            viewMode === 'previous-full' ? 'flex-1' : 'flex-1'
                                        )}
                                    >
                                        {/* Header - Always Visible */}
                                        <div
                                            className="text-white px-4 py-2.5 font-semibold text-sm flex items-center justify-between border-r-2 border-white border-b border-gray-300"
                                            style={{ backgroundColor: 'var(--appbar-bg)' }}
                                        >
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsTableCollapsed(!isTableCollapsed)}
                                                    className="text-white hover:text-gray-200 transition-colors"
                                                    title={isTableCollapsed ? 'Expand Table' : 'Collapse Table'}
                                                >
                                                    {isTableCollapsed ? (
                                                        <Triangle className="w-3 h-3 fill-white rotate-90" />
                                                    ) : (
                                                        <Triangle className="w-3 h-3 fill-white rotate-180" />
                                                    )}
                                                </button>
                                                <span>
                                                    All Previous Diagnosis History
                                                    {viewMode === 'previous-full' && ' (Expand View)'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                                                    <PopoverTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="text-white hover:text-gray-200 transition-colors"
                                                            title="Filters"
                                                        >
                                                            <Filter className="w-4 h-4" />
                                                        </button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-80 p-4" align="start" sideOffset={8}>
                                                        <div className="space-y-4">
                                                            <h4 className="font-semibold text-sm">Diagnosis</h4>
                                                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                                                {uniqueDiagnoses.map((diagnosis) => (
                                                                    <div key={diagnosis} className="flex items-center space-x-2">
                                                                        <Checkbox
                                                                            id={`filter-${diagnosis}`}
                                                                            checked={selectedDiagnoses.includes(diagnosis)}
                                                                            onCheckedChange={(checked: any) => {
                                                                                if (checked === true) {
                                                                                    setSelectedDiagnoses([...selectedDiagnoses, diagnosis]);
                                                                                } else {
                                                                                    setSelectedDiagnoses(selectedDiagnoses.filter(d => d !== diagnosis));
                                                                                }
                                                                            }}
                                                                        />
                                                                        <label
                                                                            htmlFor={`filter-${diagnosis}`}
                                                                            className="text-sm font-medium leading-none cursor-pointer"
                                                                        >
                                                                            {diagnosis}
                                                                        </label>
                                                                    </div>
                                                                ))}
                                                                {uniqueDiagnoses.length === 0 && (
                                                                    <div className="text-sm text-gray-500">No diagnoses found</div>
                                                                )}
                                                            </div>
                                                            <div className="border-t pt-4 flex justify-between items-center">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => setSelectedDiagnoses([])}
                                                                    className="text-xs h-8"
                                                                >
                                                                    Clear All
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => setIsFilterOpen(false)}
                                                                    className="text-xs h-8"
                                                                >
                                                                    Apply
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                                <button
                                                    type="button"
                                                    onClick={() => setViewMode(viewMode === 'previous-full' ? 'normal' : 'previous-full')}
                                                    className="text-white hover:text-gray-200 transition-colors"
                                                    title={viewMode === 'previous-full' ? 'Collapse View' : 'Expand Previous History'}
                                                >
                                                    {viewMode === 'previous-full' ? (
                                                        <Minimize2 className="w-4 h-4" />
                                                    ) : (
                                                        <Maximize2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Table Content - Conditionally Rendered */}
                                        {!isTableCollapsed && (
                                            <div className="overflow-y-auto max-h-[400px] border-r-2 border-blue-500">
                                                <table className="w-full">
                                                    <thead>
                                                        <tr className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 shadow-sm">
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-16">Visit</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200">Diagnosis</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-20">ICD</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-24">Origin</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-24">Status</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-24">Plan</th>
                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 w-32">Advice</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {diagnosesGroupedByVisit.map(({ visitNum, items }) => (
                                                            items.map((row, idx) => (
                                                                <tr key={row.id} className="border-b border-gray-100 even:bg-gray-50 hover:bg-gray-100 transition-colors">
                                                                    <td className="px-3 py-3 text-sm text-gray-900 border-r border-gray-200 align-top">
                                                                        {idx === 0 ? visitNum : ""}
                                                                    </td>
                                                                    <td className="px-3 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                                        {row.diagnosis}
                                                                    </td>
                                                                    <td className="px-3 py-3 text-xs font-mono text-gray-600 border-r border-gray-200">
                                                                        {row.icd || ""}
                                                                    </td>
                                                                    <td className="px-3 py-3 border-r border-gray-200">
                                                                        {row.status && (
                                                                            <span className={cn(
                                                                                "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                                                getStatusBadgeClass(row.status)
                                                                            )}>
                                                                                {row.status}
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-3 py-3 border-r border-gray-200">
                                                                        {row.action && (
                                                                            <span className={cn(
                                                                                "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                                                getActionStatusBadgeClass(row.action)
                                                                            )}>
                                                                                {getActionStatusLabel(row.action)}
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-3 py-3 text-sm text-gray-700 border-r border-gray-200">
                                                                        {row.plan || ""}
                                                                    </td>
                                                                    <td className="px-3 py-3 text-xs text-gray-600">
                                                                        {row.notes || ""}
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        ))}
                                                        {diagnosesGroupedByVisit.length === 0 && (
                                                            <tr>
                                                                <td colSpan={7} className="px-3 py-8 text-center text-sm text-gray-500">
                                                                    No previous diagnoses found
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Right Side - Last Visit */}
                                {viewMode !== 'previous-full' && (
                                    <div className={cn(
                                        viewMode === 'last-full' ? 'flex-1' : 'flex-1'
                                    )}>
                                        {/* Header */}
                                        <div
                                            className="text-white px-4 py-2.5 font-semibold text-sm flex items-center justify-between border-b border-gray-300"
                                            style={{ backgroundColor: 'var(--appbar-bg)' }}
                                        >
                                            <span>
                                                Review Changes
                                                {viewMode === 'last-full' && ' (Expand View)'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setViewMode(viewMode === 'last-full' ? 'normal' : 'last-full')}
                                                className="text-white hover:text-gray-200 transition-colors"
                                                title={viewMode === 'last-full' ? 'Collapse View' : 'Expand Last Visit'}
                                            >
                                                {viewMode === 'last-full' ? (
                                                    <Minimize2 className="w-4 h-4" />
                                                ) : (
                                                    <Maximize2 className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>

                                        {/* Table */}
                                        <div className="overflow-y-auto max-h-[400px]">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 shadow-sm">
                                                        <th className="px-2 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-16">Visit </th>
                                                        {viewMode === 'last-full' && (
                                                            <>
                                                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200">Diagnosis</th>
                                                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-20">ICD</th>
                                                            </>
                                                        )}
                                                        <th className="px-2 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-24">ORIGIN</th>
                                                        <th className="px-2 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-20">Status</th>
                                                        <th className="px-2 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200">Plan</th>
                                                        <th className="px-2 py-2 text-left text-xs font-semibold text-gray-700">Advice</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {lastVisit?.items.map((row) => (
                                                        <tr key={row.id} className="border-b border-gray-100 even:bg-gray-50 hover:bg-gray-100 transition-colors">
                                                            <td className="px-2 py-3 text-sm text-gray-900 border-r border-gray-200 text-center">
                                                                {lastVisit.visitNum}
                                                            </td>
                                                            {viewMode === 'last-full' && (
                                                                <>
                                                                    <td className="px-3 py-3 text-sm text-gray-900 border-r border-gray-200">
                                                                        {row.diagnosis}
                                                                    </td>
                                                                    <td className="px-3 py-3 text-xs font-mono text-gray-600 border-r border-gray-200">
                                                                        {row.icd || ""}
                                                                    </td>
                                                                </>
                                                            )}
                                                            <td className="px-2 py-3 border-r border-gray-200">
                                                                <span className={cn(
                                                                    "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                                    getStatusBadgeClass(row.status)
                                                                )}>
                                                                    {row.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-2 py-3 border-r border-gray-200">
                                                                <span className={cn(
                                                                    "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                                    getActionStatusBadgeClass(row.action)
                                                                )}>
                                                                    {getActionStatusLabel(row.action)}
                                                                </span>
                                                            </td>
                                                            <td className="px-2 py-3 text-xs text-gray-700 border-r border-gray-200">
                                                                {row.plan || ""}
                                                            </td>
                                                            <td className="px-2 py-3 text-xs text-gray-600">
                                                                {row.notes || ""}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {!lastVisit && (
                                                        <tr>
                                                            <td colSpan={viewMode === 'last-full' ? 7 : 5} className="px-2 py-8 text-center text-sm text-gray-500">
                                                                No last visit data
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer - Pagination */}
                        <div className="border-t border-gray-200 px-3 py-2 flex items-center justify-between bg-gray-50">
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
                            </Button>
                            <div className="text-xs text-gray-700 font-medium">
                                {diagnosesGroupedByVisit.length > 0 ? (
                                    <>
                                        Visit {diagnosesGroupedByVisit[currentVisitIndex]?.visitNum || 1} of {diagnosesGroupedByVisit.length}
                                    </>
                                ) : (
                                    'No visits'
                                )}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setCurrentVisitIndex(prev => Math.min(diagnosesGroupedByVisit.length - 1, prev + 1))}
                                disabled={currentVisitIndex >= diagnosesGroupedByVisit.length - 1}
                                className="text-gray-600 hover:text-gray-900 h-7 text-xs"
                            >
                                Next
                                <ChevronRight className="w-3.5 h-3.5 ml-1" />
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
