import React, { useState, useMemo } from "react";
import { Triangle, Filter, Maximize2, Minimize2, ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { cn } from "@/ui/utils/cn";
import {
    type DiagnosisRow,
    getStatusBadgeClass,
    ActionStatusBadge
} from "../utils/diagnosisbadgehelpers";

interface PreviousVisitsViewProps {
    diagnoses: DiagnosisRow[];         // Full Diagnosis Flow history (all visits)
    lastVisitDiagnoses?: DiagnosisRow[]; // Reviewed Visit data (main rows)
    isLoading?: boolean;
}

export function PreviousVisitsView({ diagnoses, lastVisitDiagnoses, isLoading = false }: PreviousVisitsViewProps) {

    const [selectedDiagnoses, setSelectedDiagnoses] = useState<string[]>([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isTableCollapsed, setIsTableCollapsed] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    // Track which reviewed-visit rows are expanded (keyed by row id)
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const [showAll, setShowAll] = useState(false);


    // ── Reviewed Visit rows (main table) ──────────────────────────────────────
    // Use lastVisitDiagnoses as the primary source; fall back to diagnoses if empty.
    const allReviewedRows = useMemo(() => {
        const source = (lastVisitDiagnoses && lastVisitDiagnoses.length > 0)
            ? lastVisitDiagnoses
            : diagnoses;

        const filtered = source.filter(d => {
            if (selectedDiagnoses.length === 0) return true;
            return selectedDiagnoses.includes(d.diagnosis);
        });

        // Sort by visitNumber descending (most recent first)
        return filtered.slice().sort((a, b) => (b.visitNumber || 0) - (a.visitNumber || 0));
    }, [lastVisitDiagnoses, diagnoses, selectedDiagnoses]);

    const displayedRows = useMemo(() => {
        if (showAll || allReviewedRows.length <= 3) return allReviewedRows;
        return allReviewedRows.slice(0, 3);
    }, [allReviewedRows, showAll]);

    // ── Diagnosis Flow lookup (expanded sub-rows) ─────────────────────────────
    // Group the full diagnosis flow by diagnosis name so we can look up history
    // for any given reviewed-visit row.
    const flowByDiagnosisName = useMemo(() => {
        const map = new Map<string, DiagnosisRow[]>();
        diagnoses.forEach(d => {
            const key = d.diagnosis;
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(d);
        });
        // Sort each group by visitNumber descending
        map.forEach((rows, key) => {
            map.set(key, rows.slice().sort((a, b) => (b.visitNumber || 0) - (a.visitNumber || 0)));
        });
        return map;
    }, [diagnoses]);

    // ── Unique diagnoses for filter ───────────────────────────────────────────
    const uniqueDiagnoses = useMemo(() => {
        const source = (lastVisitDiagnoses && lastVisitDiagnoses.length > 0)
            ? lastVisitDiagnoses
            : diagnoses;
        return Array.from(new Set(source.map(d => d.diagnosis))).sort();
    }, [lastVisitDiagnoses, diagnoses]);

    const toggleRow = (id: string) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleAllRows = () => {
        const expandableIds = displayedRows
            .filter(row => (flowByDiagnosisName.get(row.diagnosis) || []).length > 0)
            .map(row => row.id);

        const anyExpanded = expandableIds.some(id => expandedRows.has(id));

        if (anyExpanded) {
            setExpandedRows(new Set());
        } else {
            setExpandedRows(new Set(expandableIds));
        }
    };

    return (
        <div className={cn(
            "bg-white shadow-sm overflow-hidden border border-gray-200",
            isFullscreen && "fixed inset-0 z-50 flex flex-col"
        )}>
            {/* ── Header ─────────────────────────────────────────────────────── */}
            <div
                className="text-white px-4 py-2.5 font-semibold text-sm flex items-center justify-between border-b border-gray-300"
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
                    <span>Reviewed Visit &amp; Diagnosis Flow</span>
                    {allReviewedRows.length > 0 && (
                        <div className="flex items-center gap-1.5">
                            <span className="ml-1 px-1.5 py-0.5 bg-white/20 rounded text-[10px] font-bold">
                                {allReviewedRows.length}
                            </span>
                            <button
                                type="button"
                                onClick={toggleAllRows}
                                className="text-white/80 hover:text-white transition-colors p-0.5 hover:bg-white/10 rounded"
                                title={expandedRows.size > 0 ? "Collapse All" : "Expand All"}
                            >
                                <ChevronsUpDown className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {/* Filter */}
                    <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                        <PopoverTrigger asChild>
                            <button
                                type="button"
                                className={cn(
                                    "text-white hover:text-gray-200 transition-colors",
                                    selectedDiagnoses.length > 0 && "text-yellow-300"
                                )}
                                title="Filter by Diagnosis"
                            >
                                <Filter className="w-4 h-4" />
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-4" align="end" sideOffset={8}>
                            <div className="space-y-4">
                                <h4 className="font-semibold text-sm">Filter by Diagnosis</h4>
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


                </div>
            </div>

            {/* ── Table ──────────────────────────────────────────────────────── */}
            {!isTableCollapsed && (
                <div className={cn(
                    "overflow-auto",
                    isFullscreen ? "flex-1" : "max-h-[420px]"
                )}>
                    <table className="w-full min-w-[860px] border-collapse text-sm">
                        <thead>
                            <tr className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 shadow-sm">
                                {/* chevron col */}
                                <th className="w-8 px-2 py-2 border-r border-gray-200" />
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 min-w-[220px]">Diagnosis</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border-r border-gray-200 w-[100px]">Plan</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 min-w-[300px]">Advice / Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedRows.map((row) => {
                                const isExpanded = expandedRows.has(row.id);
                                // All diagnosis-flow rows that share the same diagnosis name
                                const flowRows = flowByDiagnosisName.get(row.diagnosis) || [];
                                const hasFlow = flowRows.length > 0;

                                return (
                                    <React.Fragment key={row.id}>
                                        {/* ── Main row: Reviewed Visit ─────── */}
                                        <tr
                                            className={cn(
                                                "border-b border-gray-100 transition-colors",
                                                isExpanded
                                                    ? "bg-blue-50/60"
                                                    : "hover:bg-blue-50/30",
                                                hasFlow && "cursor-pointer"
                                            )}
                                            onClick={() => hasFlow && toggleRow(row.id)}
                                        >
                                            {/* Expand chevron */}
                                            <td className="px-2 py-2.5 border-r border-gray-200 text-center align-middle">
                                                {hasFlow && (
                                                    <span className="text-gray-400 hover:text-blue-600 transition-colors inline-flex">
                                                        {isExpanded
                                                            ? <ChevronDown className="w-3.5 h-3.5" />
                                                            : <ChevronRight className="w-3.5 h-3.5" />
                                                        }
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2.5 border-r border-gray-200">

                                                {row.diagnosis}
                                                <span >(V:{row.visitNumber})</span>

                                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                                    {/* <span >V:{row.visitNumber}</span> */}
                                                    {row.status && (
                                                        <span className={cn(
                                                            "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                            getStatusBadgeClass(row.status)
                                                        )}>
                                                            {row.status}
                                                        </span>
                                                    )}
                                                    {row.action && <ActionStatusBadge action={row.action} />}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 text-gray-700 border-r border-gray-200">
                                                {row.plan || ""}
                                            </td>
                                            <td className="px-3 py-2.5 text-gray-700">
                                                {row.notes || ""}
                                            </td>
                                        </tr>

                                        {/* ── Expanded: Diagnosis Flow history ─ */}
                                        {isExpanded && hasFlow && (
                                            <React.Fragment>
                                                {/* Section label */}
                                                <tr className="bg-amber-50 border-b border-amber-100">
                                                    <td colSpan={4} className="px-4 py-1.5">
                                                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                                                            ↳ Diagnosis Flow
                                                        </span>
                                                        <span>{row.diagnosis}</span>
                                                    </td>
                                                </tr>
                                                {/* Sub-column header */}
                                                <tr className="bg-amber-50/50 border-b border-amber-100">
                                                    <td className="border-r border-amber-100" />
                                                    <td className="px-3 py-1.5 text-[10px] font-semibold text-amber-600 border-r border-amber-100 uppercase">Status &amp; Origin</td>
                                                    <td className="px-3 py-1.5 text-[10px] font-semibold text-amber-600 border-r border-amber-100 uppercase">Plan</td>
                                                    <td className="px-3 py-1.5 text-[10px] font-semibold text-amber-600 uppercase">Advice</td>
                                                </tr>
                                                {/* Flow data rows */}
                                                {flowRows.map((fRow) => (
                                                    <tr
                                                        key={`flow-${fRow.id}`}
                                                        className="border-b border-amber-50 bg-amber-50/10 hover:bg-amber-50/40 transition-colors"
                                                    >
                                                        <td className="border-r border-amber-100" />
                                                        <td className="px-3 py-2 border-r border-amber-100">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span >V:{fRow.visitNumber}</span>
                                                                {fRow.status && (
                                                                    <span className={cn(
                                                                        "px-2 py-0.5 text-[10px] font-medium rounded border inline-block",
                                                                        getStatusBadgeClass(fRow.status)
                                                                    )}>
                                                                        {fRow.status}
                                                                    </span>
                                                                )}
                                                                {fRow.action && <ActionStatusBadge action={fRow.action} />}
                                                            </div>
                                                        </td>
                                                        <td className="px-3 py-2 text-gray-700 border-r border-amber-100">
                                                            {fRow.plan || ""}
                                                        </td>
                                                        <td className="px-3 py-2 text-gray-700">
                                                            {fRow.notes || ""}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {/* Bottom separator — closes the Diagnosis Flow section */}
                                                <tr className="border-b-2 border-amber-300 bg-amber-50/30">
                                                    <td colSpan={4} className="py-0.5" />
                                                </tr>
                                            </React.Fragment>
                                        )}
                                    </React.Fragment>
                                );
                            })}

                            {allReviewedRows.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-3 py-10 text-center text-sm text-gray-400">
                                        No reviewed visit data found
                                    </td>
                                </tr>
                            )}
                        </tbody>

                        {allReviewedRows.length > 4 && (
                            <tfoot className="sticky bottom-0 z-20 bg-white/90 backdrop-blur-sm border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                                <tr>
                                    <td colSpan={4} className="px-3 py-2.5 text-center">
                                        <button
                                            type="button"
                                            onClick={() => setShowAll(!showAll)}
                                            className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest flex items-center justify-center gap-1.5 mx-auto px-5 py-1.5 rounded-full border border-blue-100 bg-white shadow-sm hover:shadow-md active:scale-95 transition-all"
                                        >
                                            {showAll ? (
                                                <>
                                                    <span>View Less</span>
                                                    <ChevronDown className="w-3.5 h-3.5 rotate-180" />
                                                </>
                                            ) : (
                                                <>
                                                    <span>View {allReviewedRows.length - 4} More </span>
                                                    <ChevronDown className="w-3.5 h-3.5" />
                                                </>
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            )}
        </div>
    );
}
