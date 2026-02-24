import React, { useState, useMemo, useCallback, memo } from 'react';
import type { ErrorInfo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { formatDate } from '@/core/utils/date-fmt';
import { cn } from '@/ui/utils/cn';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/ui/components/dialog/dialog';
import { SearchInput } from '@/ui/components/search-input/search-input';
import { FilterCard } from '@/ui/components/filter/card';
import { CheckboxItem } from '@/ui/components/checkbox/checkbox';
import type { DiagnosisFlowItem } from '../../../api/model-schema';
import './table-view-history.css';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STATUS_LABELS: Record<string, string> = {
    ACTIVE: 'Active',
    RESOLVED: 'Resolved',
    'RULED-OUT': 'Ruled-Out',
    RULED_OUT: 'Ruled-Out',
};

const ORIGIN_LABELS: Record<string, string> = {
    CLINICAL: 'Clinical',
    CONFIRMED: 'Confirmed',
};

const FILTER_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'RESOLVED', label: 'Resolved' },
    { value: 'RULED-OUT', label: 'Ruled-Out' },
] as const;

type FilterValue = (typeof FILTER_OPTIONS)[number]['value'];

const READ_MORE_TRUNCATE_LENGTH = 50;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface VisitRow {
    visitId: string | number | undefined;
    date: string;
    status: string | null | undefined;
    origin: string | null | undefined;
    treatment: string | null | undefined;
    notes: string | null | undefined;
}

interface TransformedDiagnosis {
    id: string;
    diagnosisName: string | null | undefined;
    currentStatus: string | null | undefined;
    currentOrigin: string | null | undefined;
    currentTreatment: string | null | undefined;
    firstDiagnosed: string;
    visits: VisitRow[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeStatus(status: string | null | undefined): string {
    return status?.toUpperCase().replace('_', '-') ?? '';
}

function formatDateDisplay(dateString: string | null | undefined): string {
    if (!dateString) return '-';
    try {
        return formatDate(new Date(dateString));
    } catch {
        return dateString;
    }
}

function transformData(data: DiagnosisFlowItem[]): TransformedDiagnosis[] {
    return data.map((item) => {
        const firstVisit: VisitRow = {
            visitId: item.visitId,
            date: formatDateDisplay(item.visitDate),
            status: item.status,
            origin: item.initialOrigin,
            treatment: item.treatment,
            notes: item.notes,
        };

        const followUpVisits: VisitRow[] = Array.isArray(item.followUpChildDetails)
            ? item.followUpChildDetails.map((followup) => ({
                visitId: followup.finalVisitId,
                date: formatDateDisplay(followup.followUpVisitDate),
                status: followup.diagnosisStatus,
                origin: followup.origin,
                treatment: followup.treatment ?? '-',
                notes: followup.notes ?? '-',
            }))
            : [];

        const visits: VisitRow[] = [firstVisit, ...followUpVisits];
        const latestVisit = visits[visits.length - 1];

        return {
            id: String(item.visitDiagnosisId),
            diagnosisName: item.diagnosisName,
            currentStatus: latestVisit.status,
            currentOrigin: latestVisit.origin,
            currentTreatment: latestVisit.treatment,
            firstDiagnosed: firstVisit.date,
            visits,
        };
    });
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ReadMoreDialogProps {
    title: string;
    content: string | null | undefined;
    className?: string;
}

const ReadMoreDialog = memo(({ title, content, className }: ReadMoreDialogProps) => {
    const safeContent = content ?? '-';

    if (safeContent === '-' || safeContent.trim() === '') {
        return <span className={className}>-</span>;
    }

    const isLong = safeContent.length > READ_MORE_TRUNCATE_LENGTH;
    const displayContent = isLong ? safeContent.substring(0, READ_MORE_TRUNCATE_LENGTH) : safeContent;

    return (
        <Dialog>
            <div className="flex items-center gap-1 overflow-hidden w-full">
                <span className={cn('leading-none', className)}>{displayContent}</span>
                {isLong && (
                    <DialogTrigger asChild>
                        <button
                            type="button"
                            aria-label={`Read full ${title}`}
                            className="text-[10px] font-black text-blue-500 hover:text-blue-700 hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
                            onClick={(e) => e.stopPropagation()}
                        >
                            …more
                        </button>
                    </DialogTrigger>
                )}
            </div>
            <DialogContent
                className="max-w-md"
                aria-describedby="read-more-content"
                onClick={(e) => e.stopPropagation()}
            >
                <DialogHeader className="border-b pb-3">
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <div id="read-more-content" className="pt-2 text-sm text-slate-700 whitespace-pre-wrap">
                    {safeContent}
                </div>
            </DialogContent>
        </Dialog>
    );
});
ReadMoreDialog.displayName = 'ReadMoreDialog';

// ---- Status badge ----

const CheckCircleIcon = () => (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const XCircleIcon = () => (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const StatusBadge = memo(({ status }: { status: string | null | undefined }) => {
    const normalized = normalizeStatus(status);
    const label = STATUS_LABELS[normalized];

    if (normalized === 'ACTIVE') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircleIcon />
                Active
            </span>
        );
    }
    if (normalized === 'RESOLVED') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <CheckCircleIcon />
                Resolved
            </span>
        );
    }
    if (normalized === 'RULED-OUT') {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <XCircleIcon />
                Ruled-Out
            </span>
        );
    }

    return <span className="text-xs text-slate-500">{label ?? status ?? '-'}</span>;
});
StatusBadge.displayName = 'StatusBadge';

// ---- Origin badge ----

const OriginBadge = memo(({ origin }: { origin: string | null | undefined }) => {
    const normalized = origin?.toUpperCase();
    if (normalized === 'CLINICAL') return <span className="text-xs font-medium text-blue-600">Clinical</span>;
    if (normalized === 'CONFIRMED') return <span className="text-xs font-medium text-emerald-600">Confirmed</span>;
    return <span className="text-xs text-slate-500">{origin ?? '-'}</span>;
});
OriginBadge.displayName = 'OriginBadge';

// ---- Loading skeleton ----

const TableSkeleton = () => (
    <div className="p-4" aria-busy="true" aria-label="Loading diagnosis history">
        <div className="flex items-center gap-4 mb-4">
            <div className="h-9 w-64 bg-slate-200 rounded animate-pulse" />
            <div className="h-9 w-28 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 h-10" />
            {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4 px-3 py-3 border-b border-slate-100">
                    <div className="h-4 w-4 bg-slate-200 rounded animate-pulse shrink-0" />
                    <div className="h-4 flex-1 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-20 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                    <div className="h-4 w-16 bg-slate-200 rounded animate-pulse" />
                </div>
            ))}
        </div>
    </div>
);

// ---- Error boundary ----

interface ErrorBoundaryState {
    hasError: boolean;
    message: string;
}

class DiagnosisTableErrorBoundary extends React.Component<
    { children: React.ReactNode },
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = { hasError: false, message: '' };

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, message: error.message };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        // In production, wire this to your observability stack (e.g. Sentry)
        console.error('[DiagnosisHistoryTable] Unhandled error:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 text-center text-sm text-red-500" role="alert">
                    Something went wrong loading the diagnosis history. Please refresh and try again.
                </div>
            );
        }
        return this.props.children;
    }
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export interface DiagnosisHistoryTableProps {
    data: DiagnosisFlowItem[];
    isLoading?: boolean;
    /** Optional error state driven externally (e.g. from a query hook) */
    error?: Error | null;
}

const DiagnosisHistoryTableInner = ({ data, isLoading, error }: DiagnosisHistoryTableProps) => {
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<FilterValue>('all');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [tempFilterStatus, setTempFilterStatus] = useState<FilterValue>('all');

    const toggleRow = useCallback((id: string) => {
        setExpandedRows((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const handleRowKeyDown = useCallback(
        (e: React.KeyboardEvent, id: string) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleRow(id);
            }
        },
        [toggleRow],
    );

    const transformedData = useMemo(() => transformData(data ?? []), [data]);

    const filteredData = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();
        return transformedData.filter((d) => {
            const matchesSearch =
                !search || d.diagnosisName?.toLowerCase().includes(search);
            const matchesFilter =
                filterStatus === 'all' ||
                normalizeStatus(d.currentStatus) === filterStatus;
            return matchesSearch && matchesFilter;
        });
    }, [transformedData, searchTerm, filterStatus]);

    const activeFilterLabel = useMemo(() => {
        if (filterStatus === 'all') return 'Filter Status';
        const found = FILTER_OPTIONS.find((o) => o.value === filterStatus);
        return `Status: ${found?.label ?? filterStatus}`;
    }, [filterStatus]);

    // --- Render states ---

    if (isLoading) return <TableSkeleton />;

    if (error) {
        return (
            <div className="p-8 text-center text-sm text-red-500" role="alert">
                Failed to load diagnosis history: {error.message}
            </div>
        );
    }

    return (
        <div className="p-4">
            {/* Filters */}
            <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex-1 max-w-md">
                    <SearchInput
                        placeholder="Search by diagnosis…"
                        value={searchTerm}
                        onTextChanged={setSearchTerm}
                    />
                </div>
                <FilterCard
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    activeFiltersLabel={activeFilterLabel}
                    onApply={() => {
                        setFilterStatus(tempFilterStatus);
                        setIsFilterOpen(false);
                    }}
                    onClear={() => {
                        setTempFilterStatus('all');
                        setFilterStatus('all');
                        setIsFilterOpen(false);
                    }}
                >
                    <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                            Filter by Status
                        </h4>
                        <div className="space-y-2">
                            {FILTER_OPTIONS.map(({ value, label }) => (
                                <CheckboxItem
                                    key={value}
                                    id={`status-${value}`}
                                    label={label}
                                    checked={tempFilterStatus === value}
                                    onCheckedChange={(checked) => {
                                        if (checked) setTempFilterStatus(value);
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </FilterCard>
            </div>

            {/* Main Table */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <table
                    className="w-full compact-table"
                    aria-label="Diagnosis history"
                    role="grid"
                >
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="w-8" aria-label="Expand row" />
                            <th className="text-left" scope="col">Diagnosis</th>
                            <th className="text-left w-28" scope="col">Status</th>
                            <th className="text-left w-28" scope="col">Origin</th>
                            <th className="text-left w-32" scope="col">Plan</th>
                            <th className="text-left w-32" scope="col">First Diagnosed</th>
                            <th className="text-left w-24" scope="col">Visits</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((diagnosis) => {
                            const isExpanded = expandedRows.has(diagnosis.id);
                            const visitCount = diagnosis.visits.length;

                            return (
                                <React.Fragment key={diagnosis.id}>
                                    <tr
                                        className="border-b border-slate-200 hover-row cursor-pointer"
                                        onClick={() => toggleRow(diagnosis.id)}
                                        onKeyDown={(e) => handleRowKeyDown(e, diagnosis.id)}
                                        tabIndex={0}
                                        aria-expanded={isExpanded}
                                        role="row"
                                    >
                                        <td className="text-center" aria-hidden="true">
                                            {isExpanded ? (
                                                <ChevronDown className="w-4 h-4 text-slate-400 inline" />
                                            ) : (
                                                <ChevronRight className="w-4 h-4 text-slate-400 inline" />
                                            )}
                                        </td>
                                        <td className="font-medium text-slate-900">
                                            <ReadMoreDialog
                                                title="Diagnosis Name"
                                                content={diagnosis.diagnosisName}
                                            />
                                        </td>
                                        <td>
                                            <StatusBadge status={diagnosis.currentStatus} />
                                        </td>
                                        <td>
                                            <OriginBadge origin={diagnosis.currentOrigin} />
                                        </td>
                                        <td className="text-slate-700">
                                            <ReadMoreDialog
                                                title="Treatment Plan"
                                                content={diagnosis.currentTreatment}
                                            />
                                        </td>
                                        <td className="text-slate-600">{diagnosis.firstDiagnosed}</td>
                                        <td>
                                            <span className="text-xs text-slate-600">
                                                {visitCount} {visitCount !== 1 ? 'visits' : 'visit'}
                                            </span>
                                        </td>
                                    </tr>

                                    {isExpanded && (
                                        <tr className="bg-slate-50">
                                            <td colSpan={7} className="p-0">
                                                <div className="px-1 py-1">
                                                    <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                                                        Visit History
                                                    </div>
                                                    <div className="bg-white rounded border border-slate-200 overflow-hidden">
                                                        <table
                                                            className="w-full nested-table"
                                                            aria-label={`Visit history for ${diagnosis.diagnosisName ?? 'diagnosis'}`}
                                                        >
                                                            <thead>
                                                                <tr className="border-b border-slate-200">
                                                                    <th className="text-left w-20" scope="col">Visit ID</th>
                                                                    <th className="text-left" scope="col">Date</th>
                                                                    <th className="text-left" scope="col">Status</th>
                                                                    <th className="text-left" scope="col">Origin</th>
                                                                    <th className="text-left" scope="col">Treatment Plan</th>
                                                                    <th className="text-left" scope="col">Clinical Notes</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {diagnosis.visits.map((visit, idx) => (
                                                                    <tr
                                                                        key={`${visit.visitId ?? 'unknown'}-${idx}`}
                                                                        className={cn(
                                                                            idx !== visitCount - 1 && 'border-b border-slate-100',
                                                                            'hover:bg-slate-50',
                                                                        )}
                                                                    >
                                                                        <td className="text-slate-500 font-mono text-[10px]">
                                                                            {visit.visitId}
                                                                        </td>
                                                                        <td className="text-slate-900 font-medium">{visit.date}</td>
                                                                        <td>
                                                                            <StatusBadge status={visit.status} />
                                                                        </td>
                                                                        <td>
                                                                            <OriginBadge origin={visit.origin} />
                                                                        </td>
                                                                        <td className="text-slate-700">
                                                                            <ReadMoreDialog
                                                                                title="Treatment Plan"
                                                                                content={visit.treatment}
                                                                            />
                                                                        </td>
                                                                        <td className="text-slate-600">
                                                                            <ReadMoreDialog
                                                                                title="Clinical Notes"
                                                                                content={visit.notes}
                                                                            />
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}

                        {filteredData.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-3 py-10 text-center text-sm text-slate-400"
                                    role="cell"
                                >
                                    {searchTerm || filterStatus !== 'all'
                                        ? 'No diagnoses match your search or filter.'
                                        : 'No diagnosis history found.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const DiagnosisHistoryTable = (props: DiagnosisHistoryTableProps) => (
    <DiagnosisTableErrorBoundary>
        <DiagnosisHistoryTableInner {...props} />
    </DiagnosisTableErrorBoundary>
);

export default DiagnosisHistoryTable;