
import { Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { type DiagnosisRow, getStatusBadgeClass, getActionStatusBadgeClass, getActionStatusLabel } from "./previous-visits-utils";

interface LastVisitViewProps {
    lastVisit: { visitNum: number; items: DiagnosisRow[] } | undefined;
    viewMode: 'normal' | 'previous-full' | 'last-full';
    onToggleViewMode: () => void;
}

export function LastVisitView({ lastVisit, viewMode, onToggleViewMode }: LastVisitViewProps) {
    if (viewMode === 'previous-full') return null;

    return (
        <div className={cn(
            viewMode === 'last-full' ? 'flex-1' : 'flex-1'
        )}>
            {/* Header */}
            <div
                className="text-white px-4 py-2.5 font-semibold text-sm flex items-center justify-between border-b border-gray-300"
                style={{ backgroundColor: 'var(--appbar-bg)' }}
            >
                <span>
                    Last Visit
                    {viewMode === 'last-full' && ' (Expand View)'}
                </span>
                <button
                    type="button"
                    onClick={onToggleViewMode}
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
    );
}
