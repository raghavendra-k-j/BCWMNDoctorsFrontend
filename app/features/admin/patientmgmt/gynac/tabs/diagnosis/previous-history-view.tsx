
import { cn } from "@/ui/utils/cn";
import { Filter, Triangle, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { type DiagnosisRow, getStatusBadgeClass, getActionStatusBadgeClass, getActionStatusLabel } from "./previous-visits-utils";
import { useState } from "react";

interface PreviousHistoryViewProps {
    visits: { visitNum: number; items: DiagnosisRow[] }[];
    viewMode: 'normal' | 'previous-full' | 'last-full';
    onToggleViewMode: () => void;
    isTableCollapsed: boolean;
    onToggleCollapse: () => void;
    uniqueDiagnoses: string[];
    selectedDiagnoses: string[];
    onSelectedDiagnosesChange: (diagnoses: string[]) => void;
}

export function PreviousHistoryView({
    visits,
    viewMode,
    onToggleViewMode,
    isTableCollapsed,
    onToggleCollapse,
    uniqueDiagnoses,
    selectedDiagnoses,
    onSelectedDiagnosesChange
}: PreviousHistoryViewProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    if (viewMode === 'last-full') return null;

    return (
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
                        onClick={onToggleCollapse}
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
                        Previous History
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
                                                        onSelectedDiagnosesChange([...selectedDiagnoses, diagnosis]);
                                                    } else {
                                                        onSelectedDiagnosesChange(selectedDiagnoses.filter(d => d !== diagnosis));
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
                                        onClick={() => onSelectedDiagnosesChange([])}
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
                        onClick={onToggleViewMode}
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
                            {visits.map(({ visitNum, items }) => (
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
                            {visits.length === 0 && (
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
    );
}
