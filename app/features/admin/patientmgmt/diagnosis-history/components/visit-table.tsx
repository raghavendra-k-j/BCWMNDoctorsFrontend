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
        <div className="text-xxs text-slate-500 font-semibold uppercase mb-3 px-1 tracking-tight">
            Visit History
        </div>

        {/* Nested Table Container */}
        <div className="bg-white rounded border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm">
                {/* Table Header */}
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="text-left px-3 py-2 w-16 uppercase text-xxs font-semibold text-slate-600">
                            ID
                        </th>
                        <th className="text-left px-3 py-2 uppercase text-xxs font-semibold text-slate-600">
                            Date
                        </th>
                        <th className="text-left px-3 py-2 uppercase text-xxs font-semibold text-slate-600">
                            Status
                        </th>
                        <th className="hidden text-left px-3 py-2 md:table-cell uppercase text-xxs font-semibold text-slate-600">
                            Origin
                        </th>
                        <th className="hidden text-left px-3 py-2 lg:table-cell uppercase text-xxs font-semibold text-slate-600">
                            Plan
                        </th>
                        <th className="hidden text-left px-3 py-2 lg:table-cell uppercase text-xxs font-semibold text-slate-600">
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
        <td colSpan={7} className="px-4 py-8 text-center text-xxs text-slate-400">
            {hasFilters
                ? 'No diagnoses match your search or filter.'
                : 'No diagnosis history found.'}
        </td>
    </tr>
));
EmptyState.displayName = 'EmptyState';