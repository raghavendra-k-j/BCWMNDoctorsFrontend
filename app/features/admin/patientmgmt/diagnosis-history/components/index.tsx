import React, { memo } from 'react';
import { MainRow } from './table-rows';
import { VisitTable } from './visit-table';
import { EmptyState } from './visit-table';
import type { TransformedDiagnosis } from '../types';

/**
 * Main diagnosis table component
 * Displays diagnosis list with expandable visit history
 */
interface DiagnosisTableProps {
    filteredData: TransformedDiagnosis[];
    expandedRows: Set<string>;
    onToggleRow: (id: string) => void;
    onRowKeyDown: (e: React.KeyboardEvent, id: string) => void;
    hasFilters: boolean;
}

export const DiagnosisTable = memo(
    ({
        filteredData,
        expandedRows,
        onToggleRow,
        onRowKeyDown,
        hasFilters,
    }: DiagnosisTableProps) => (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table
                    className="w-full text-sm"
                    aria-label="Diagnosis history"
                    role="grid"
                >
                    {/* Table Header */}
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="w-8 px-2 md:px-4" />
                            <th className="text-left px-2 py-3 text-xxs md:px-4 uppercase">
                                Diagnosis
                            </th>
                            <th className="text-left px-2 py-3 text-xxs md:px-4 uppercase">
                                Status
                            </th>
                            <th className="hidden text-left px-2 py-3 text-xxs md:table-cell md:px-4 uppercase">
                                Origin
                            </th>
                            <th className="hidden text-left px-2 py-3 text-xxs lg:table-cell lg:px-4 uppercase">
                                Plan
                            </th>
                            <th className="hidden text-left px-2 py-3 text-xxs lg:table-cell lg:px-4 uppercase">
                                First Diagnosed
                            </th>
                            <th className="hidden text-left px-2 py-3 text-xxs lg:table-cell lg:px-4 uppercase">
                                Visits
                            </th>
                        </tr>
                    </thead>

                    {/* Table Body */}
                    <tbody>
                        {filteredData.length === 0 ? (
                            <EmptyState hasFilters={hasFilters} />
                        ) : (
                            filteredData.map((diagnosis) => {
                                const isExpanded = expandedRows.has(diagnosis.id);
                                return (
                                    <React.Fragment key={diagnosis.id}>
                                        <MainRow
                                            diagnosis={diagnosis}
                                            isExpanded={isExpanded}
                                            onToggle={() => onToggleRow(diagnosis.id)}
                                            onKeyDown={(e) => onRowKeyDown(e, diagnosis.id)}
                                        />
                                        {isExpanded && (
                                            <tr className="bg-slate-50">
                                                <td colSpan={7} className="p-0">
                                                    <VisitTable
                                                        visits={diagnosis.visits}
                                                        diagnosisName={diagnosis.diagnosisName}
                                                    />
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    ),
);
DiagnosisTable.displayName = 'DiagnosisTable';

// Re-export all components
export { FilterSection } from './filter-section';
export { StatusBadge, OriginBadge } from './badges';
export { TableSkeleton, ErrorState, DiagnosisTableErrorBoundary } from './states';
export { VisitTable, EmptyState } from './visit-table';
export { MainRow, VisitRowComponent } from './table-rows';