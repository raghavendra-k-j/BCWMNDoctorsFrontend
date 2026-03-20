import { logger } from '@/core/utils/logger';
import React, { memo } from 'react';
import type { ErrorInfo } from 'react';

/**
 * Skeleton loader for table
 * Shows animated placeholders while data is loading
 */
export const TableSkeleton = memo(() => (
    <div className="p-4" aria-busy="true" aria-label="Loading diagnosis history">
        <div className="flex flex-col gap-4 mb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="h-9 w-full bg-slate-200 rounded animate-pulse lg:w-64" />
            <div className="h-9 w-full bg-slate-200 rounded animate-pulse lg:w-28" />
        </div>
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 h-10" />
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-2 px-2 py-3 border-b border-slate-100 md:gap-4 md:px-4">
                    <div className="h-4 w-4 bg-slate-200 rounded animate-pulse shrink-0" />
                    <div className="h-4 flex-1 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
                    <div className="hidden h-4 w-16 bg-slate-200 rounded animate-pulse sm:block" />
                </div>
            ))}
        </div>
    </div>
));
TableSkeleton.displayName = 'TableSkeleton';

/**
 * Error state component
 * Displays error message with appropriate styling
 */
interface ErrorStateProps {
    message: string;
}

export const ErrorState = memo(({ message }: ErrorStateProps) => (
    <div className="p-6 text-center text-sm text-red-500 md:p-8" role="alert">
        {message}
    </div>
));
ErrorState.displayName = 'ErrorState';

/**
 * Error boundary component
 * Catches errors in child components and displays fallback UI
 */
interface ErrorBoundaryProps {
    children: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    message: string;
}

export class DiagnosisTableErrorBoundary extends React.Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, message: '' };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, message: error.message };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        logger.error('[DiagnosisHistoryTable] Error:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <ErrorState message="Something went wrong. Please refresh and try again." />
            );
        }
        return this.props.children;
    }
}