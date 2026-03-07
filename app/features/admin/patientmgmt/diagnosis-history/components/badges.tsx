import React, { memo } from 'react';
import { CheckCircleIcon, XCircleIcon } from './icons';
import { normalizeStatus } from '../utils';

/**
 * Status badge component
 * Displays status with appropriate icon and color
 */
export const StatusBadge = memo(({ status }: { status: string | null | undefined }) => {
    const normalized = normalizeStatus(status);

    if (normalized === 'ACTIVE') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircleIcon />
                <span className="hidden sm:inline">Active</span>
                <span className="sm:hidden">A</span>
            </span>
        );
    }

    if (normalized === 'RESOLVED') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <CheckCircleIcon />
                <span className="hidden sm:inline">Resolved</span>
                <span className="sm:hidden">R</span>
            </span>
        );
    }

    if (normalized === 'RULED-OUT') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <XCircleIcon />
                <span className="hidden sm:inline">Ruled-Out</span>
                <span className="sm:hidden">X</span>
            </span>
        );
    }

    return <span className="text-xs text-slate-500">-</span>;
});
StatusBadge.displayName = 'StatusBadge';

/**
 * Origin badge component
 * Displays diagnosis origin (Clinical or Confirmed)
 */
export const OriginBadge = memo(({ origin }: { origin: string | null | undefined }) => {
    const normalized = origin?.toUpperCase();

    if (normalized === 'CLINICAL') {
        return <span className="text-xs font-medium text-blue-600">Clinical</span>;
    }

    if (normalized === 'CONFIRMED') {
        return <span className="text-xs font-medium text-emerald-600">Confirmed</span>;
    }

    return <span className="text-xs text-slate-500">-</span>;
});
OriginBadge.displayName = 'OriginBadge';