import React, { memo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/ui/utils/cn';
import { TruncatedCell } from '@/features/shared/components/datatable/tablemodal';
import { StatusBadge, OriginBadge } from './badges';
import type { MainRowProps, VisitRow } from '../types';

/**
 * Main diagnosis row component
 * Displays diagnosis information with expandable details
 */
export const MainRow = memo(({ diagnosis, isExpanded, onToggle, onKeyDown }: MainRowProps) => (
    <tr
        className="border-b border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
        onClick={onToggle}
        onKeyDown={onKeyDown}
        tabIndex={0}
        aria-expanded={isExpanded}
        role="row"
    >
        {/* Expand/Collapse Icon */}
        <td className="w-8 px-2 py-3 text-center md:px-4" aria-hidden="true">
            {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-400 inline" />
            ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 inline" />
            )}
        </td>

        {/* Diagnosis Name */}
        <td className="px-2 py-3 text-sm md:px-4">
            <TruncatedCell
                text={diagnosis.diagnosisName ?? ''}
                maxLength={30}
                title="Diagnosis Name"
            />
        </td>

        {/* Current Status */}
        <td className="px-2 py-3 md:px-4 text-xs">
            <StatusBadge status={diagnosis.currentStatus} />
        </td>

        {/* Origin (Hidden on mobile) */}
        <td className="hidden px-2 py-3 md:table-cell md:px-4 text-xs">
            <OriginBadge origin={diagnosis.currentOrigin} />
        </td>

        {/* Treatment Plan (Hidden on tablet) */}
        <td className="hidden px-2 py-3 lg:table-cell lg:px-4 text-slate-700 text-xs">
            <TruncatedCell
                text={diagnosis.currentTreatment ?? ''}
                maxLength={30}
                title="Treatment Plan"
            />
        </td>

        {/* First Diagnosed Date (Hidden on tablet) */}
        <td className="hidden px-2 py-3 lg:table-cell lg:px-4 text-slate-600 text-xs font-medium whitespace-nowrap">
            {diagnosis.firstDiagnosed}
        </td>

        {/* Visit Count (Hidden on tablet) */}
        <td className="hidden px-2 py-3 lg:table-cell lg:px-4 text-xs">
            <span className="text-slate-600">
                {diagnosis.visits.length} {diagnosis.visits.length !== 1 ? 'visits' : 'visit'}
            </span>
        </td>
    </tr>
));
MainRow.displayName = 'MainRow';

/**
 * Visit row component
 * Displays a single visit record within the nested table
 */
interface VisitRowComponentProps {
    visit: VisitRow;
    index: number;
    totalVisits: number;
}

export const VisitRowComponent = memo(
    ({ visit, index, totalVisits }: VisitRowComponentProps) => (
        <tr
            className={cn(
                'hover:bg-slate-50 transition-colors',
                index !== totalVisits - 1 && 'border-b border-slate-100',
            )}
        >
            {/* Visit ID */}
            <td className="px-2 py-2 text-slate-500 md:px-3">
                {String(visit.visitId).slice(0, 8)}
            </td>

            {/* Visit Date */}
            <td className="px-2 py-2 text-slate-900 md:px-3">{visit.date}</td>

            {/* Status */}
            <td className="px-2 py-2 md:px-3">
                <StatusBadge status={visit.status} />
            </td>

            {/* Origin (Hidden on mobile) */}
            <td className="hidden px-2 py-2 md:table-cell md:px-3">
                <OriginBadge origin={visit.origin} />
            </td>

            {/* Treatment Plan (Hidden on tablet) */}
            <td className="hidden px-2 py-2 lg:table-cell lg:px-3">
                <TruncatedCell
                    text={visit.treatment ?? ''}
                    maxLength={25}
                    title="Treatment Plan"
                />
            </td>

            {/* Clinical Notes (Hidden on tablet) */}
            <td className="hidden px-2 py-2 lg:table-cell lg:px-3">
                <TruncatedCell
                    text={visit.notes ?? ''}
                    maxLength={25}
                    title="Clinical Notes"
                />
            </td>
        </tr>
    ),
);
VisitRowComponent.displayName = 'VisitRowComponent';