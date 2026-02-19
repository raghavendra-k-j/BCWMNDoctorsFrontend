import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { formatDate } from '@/core/utils/date-fmt';
import { cn } from "@/ui/utils/cn";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/components/dialog/dialog";
import { SearchInput } from '@/ui/components/search-input/search-input';
import { FilterCard } from '@/ui/components/filter/card';
import { CheckboxItem } from '@/ui/components/checkbox/checkbox';
import type { DiagnosisFlowItem } from '../../../api/model-schema';

const ReadMoreDialog = ({
    title,
    content,
    className,
}: {
    title: string;
    content: string,
    className?: string;
}) => {
    if (!content || content === "-") return <span className={className}>-</span>;

    const isLong = content.length > 19;
    const displayContent = isLong ? content.substring(0, 19) : content;

    return (
        <Dialog>
            <div className="flex items-center gap-1 overflow-hidden w-full">
                <span className={cn("leading-none", className)}>
                    {displayContent}
                </span>
                {isLong && (
                    <DialogTrigger asChild>
                        <button
                            type="button"
                            className="text-[10px] font-black text-blue-500 hover:text-blue-700 hover:underline shrink-0"
                            onClick={(e) => e.stopPropagation()}
                        >
                            ...more
                        </button>
                    </DialogTrigger>
                )}
            </div>
            <DialogContent className="max-w-md" onClick={(e) => e.stopPropagation()}>
                <DialogHeader className="border-b pb-3">
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <div className="pt-2 text-sm text-slate-700 whitespace-pre-wrap">
                    {content}
                </div>
            </DialogContent>
        </Dialog>
    );
};

interface DiagnosisHistoryTableProps {
    data: DiagnosisFlowItem[];
    isLoading?: boolean;
}

const DiagnosisHistoryTable = ({ data, isLoading }: DiagnosisHistoryTableProps) => {
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [tempFilterStatus, setTempFilterStatus] = useState('all');

    const toggleRow = (id: string) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const getStatusBadge = (status: string | null | undefined) => {
        const s = status?.toUpperCase();
        if (s === 'RESOLVED') return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Resolved
            </span>
        );
        if (s === 'ACTIVE') return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Active
            </span>
        );
        if (s === 'RULED-OUT' || s === 'RULED_OUT') return (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Ruled-Out
            </span>
        );
        return <span className="text-xs text-slate-600">{status}</span>;
    };

    const getOriginBadge = (origin: string | null | undefined) => {
        const o = origin?.toUpperCase();
        if (o === 'CLINICAL') return <span className="text-xs font-medium text-blue-600">Clinical</span>;
        if (o === 'CONFIRMED') return <span className="text-xs font-medium text-emerald-600">Confirmed</span>;
        return <span className="text-xs text-slate-600">{origin}</span>;
    };

    const formatDateDisplay = (dateString: string | null | undefined) => {
        if (!dateString) return '-';
        return formatDate(new Date(dateString));
    };

    const transformedData = (data || []).map((item: DiagnosisFlowItem) => {
        const visitsList: any[] = [{
            visitId: item.visitId,
            date: formatDateDisplay(item.visitDate),
            status: item.status,
            origin: item.initialOrigin,
            treatment: '-',
            notes: '-'
        }];

        if (Array.isArray(item.followUpChildDetails) && item.followUpChildDetails.length > 0) {
            item.followUpChildDetails.forEach((followup: any) => {
                visitsList.push({
                    visitId: followup.finalVisitId,
                    date: formatDateDisplay(followup.followUpVisitDate),
                    status: followup.diagnosisStatus,
                    origin: followup.origin,
                    treatment: followup.treatment,
                    notes: followup.notes
                });
            });
        }

        const latestVisit = visitsList[visitsList.length - 1];

        return {
            id: item.visitDiagnosisId.toString(),
            diagnosisName: item.diagnosisName,
            currentStatus: latestVisit.status,
            currentOrigin: latestVisit.origin,
            currentTreatment: latestVisit.treatment,
            firstDiagnosed: visitsList[0].date,
            visits: visitsList
        };
    });

    const filteredData = transformedData.filter((d: any) => {
        const matchesSearch = d.diagnosisName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || d.currentStatus === filterStatus;
        return matchesSearch && matchesFilter;
    });

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-2 text-sm text-slate-500">Loading history...</p>
            </div>
        );
    }

    return (
        <div className="p-4">
            <style>{`
        .compact-table th { font-size: 11px; font-weight: 600; padding: 8px 12px; color: #475569; text-transform: uppercase; letter-spacing: 0.025em; }
        .compact-table td { font-size: 13px; padding: 10px 12px; color: #1e293b; }
        .nested-table th { font-size: 11px; font-weight: 600; padding: 6px 12px; color: #475569; background-color: #f8fafc; }
        .nested-table td { font-size: 12px; padding: 6px 12px; }
        .hover-row:hover { background-color: #f8fafc; }
      `}</style>

            {/* Filters */}
            <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex-1 max-w-md">
                    <SearchInput
                        placeholder="Search by diagnosis..."
                        value={searchTerm}
                        onTextChanged={(val) => setSearchTerm(val)}
                    />
                </div>
                <FilterCard
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    activeFiltersLabel={filterStatus === 'all' ? "Filter Status" : `Status: ${filterStatus}`}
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
                            {['all', 'Active', 'RESOLVED', 'Ruled-Out'].map((status) => (
                                <CheckboxItem
                                    key={status}
                                    id={`status-${status}`}
                                    label={status === 'all' ? "All Status" : status}
                                    checked={tempFilterStatus === status}
                                    onCheckedChange={(checked) => {
                                        if (checked) setTempFilterStatus(status);
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </FilterCard>
            </div>

            {/* Main Table */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <table className="w-full compact-table">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="w-8"></th>
                            <th className="text-left">Diagnosis</th>
                            <th className="text-left w-28">Status</th>
                            <th className="text-left w-28">Origin</th>
                            <th className="text-left w-32">Plan</th>
                            <th className="text-left w-32">First Diagnosed</th>
                            <th className="text-left w-24">Visits</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((diagnosis) => {
                            const isExpanded = expandedRows.has(diagnosis.id);
                            return (
                                <React.Fragment key={diagnosis.id}>
                                    <tr
                                        className="border-b border-slate-200 hover-row cursor-pointer"
                                        onClick={() => toggleRow(diagnosis.id)}
                                    >
                                        <td className="text-center">
                                            {isExpanded
                                                ? <ChevronDown className="w-4 h-4 text-slate-400 inline" />
                                                : <ChevronRight className="w-4 h-4 text-slate-400 inline" />
                                            }
                                        </td>
                                        <td className="font-medium text-slate-900">

                                            <ReadMoreDialog title="Diagnosis Name" content={diagnosis.diagnosisName || "-"} />
                                        </td>
                                        <td>{getStatusBadge(diagnosis.currentStatus)}</td>
                                        <td>{getOriginBadge(diagnosis.currentOrigin)}</td>
                                        <td className="text-slate-700">
                                            <ReadMoreDialog title="Treatment Plan" content={diagnosis.currentTreatment || "-"} />
                                        </td>
                                        <td className="text-slate-600">{diagnosis.firstDiagnosed}</td>
                                        <td><span className="text-xs text-slate-600">{diagnosis.visits.length} visit{diagnosis.visits.length !== 1 ? 's' : ''}</span></td>
                                    </tr>

                                    {isExpanded && (
                                        <tr className="bg-slate-50">
                                            <td colSpan={7} className="p-0">
                                                <div className="px-1 py-1">
                                                    <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Visit History</div>
                                                    <div className="bg-white rounded border border-slate-200 overflow-hidden">
                                                        <table className="w-full nested-table">
                                                            <thead>
                                                                <tr className="border-b border-slate-200">
                                                                    <th className="text-left">Date</th>
                                                                    <th className="text-left">Status</th>
                                                                    <th className="text-left">Origin</th>
                                                                    <th className="text-left">Treatment Plan</th>
                                                                    <th className="text-left">Clinical Notes</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {diagnosis.visits.map((visit, idx) => (
                                                                    <tr key={idx} className={`${idx !== diagnosis.visits.length - 1 ? 'border-b border-slate-100' : ''} hover:bg-slate-50`}>
                                                                        <td className="text-slate-900 font-medium">{visit.date}</td>
                                                                        <td>{getStatusBadge(visit.status)}</td>
                                                                        <td>{getOriginBadge(visit.origin)}</td>
                                                                        <td className="text-slate-700">
                                                                            <ReadMoreDialog title="Treatment Plan" content={visit.treatment || "-"} />
                                                                        </td>
                                                                        <td className="text-slate-600">
                                                                            <ReadMoreDialog title="Clinical Notes" content={visit.notes || "-"} />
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
                                <td colSpan={7} className="px-3 py-10 text-center text-sm text-slate-400">
                                    No diagnosis history found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DiagnosisHistoryTable;