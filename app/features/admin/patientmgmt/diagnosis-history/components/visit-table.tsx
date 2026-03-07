import React, { memo } from 'react';
import { VisitRowComponent } from './table-rows';
import type { VisitTableProps, EmptyStateProps } from '../types';

/**
 * Visit history nested table
 * Displays all visits for an expanded diagnosis
 */
export const VisitTable = memo(({ visits, diagnosisName }: VisitTableProps) => (
    <div className="px-2 py-3 md:px-4">
        {/* Section Header */}
        <div className="text-xs text-slate-700 uppercase mb-3">
            Visit History
        </div>

        {/* Nested Table */}
        <div className="bg-white rounded border border-slate-200 overflow-x-auto">
            <table className="w-full text-xs md:text-sm">
                {/* Table Header */}
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="text-left px-2 py-2 md:px-3 w-16 uppercase text-xs">
                            ID
                        </th>
                        <th className="text-left px-2 py-2 md:px-3 uppercase text-xs">
                            Date
                        </th>
                        <th className="text-left px-2 py-2 md:px-3 uppercase text-xs">
                            Status
                        </th>
                        <th className="hidden text-left px-2 py-2 md:px-3 md:table-cell uppercase text-xs">
                            Origin
                        </th>
                        <th className="hidden text-left px-2 py-2 md:px-3 lg:table-cell uppercase text-xs">
                            Plan
                        </th>
                        <th className="hidden text-left px-2 py-2 md:px-3 lg:table-cell uppercase text-xs">
                            Notes
                        </th>
                    </tr>
                </thead>

                {/* Table Body */}
                <tbody>
                    {visits.map((visit, idx) => (
                        <VisitRowComponent
                            key={`${visit.visitId ?? 'unknown'}-${idx}`}
                            visit={visit}
                            index={idx}
                            totalVisits={visits.length}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    </div>
));
VisitTable.displayName = 'VisitTable';

/**
 * Empty state component
 * Displays when no data matches search/filter criteria
 */
export const EmptyState = memo(({ hasFilters }: EmptyStateProps) => (
    <tr>
        <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
            {hasFilters
                ? 'No diagnoses match your search or filter.'
                : 'No diagnosis history found.'}
        </td>
    </tr>
));
EmptyState.displayName = 'EmptyState';