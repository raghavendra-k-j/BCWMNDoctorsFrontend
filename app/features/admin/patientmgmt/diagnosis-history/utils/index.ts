import { formatDate } from '@/core/utils/date-fmt';
import type { VisitRow, TransformedDiagnosis } from '../types';

/**
 * Normalize status string to uppercase with dashes
 * Handles both underscore and dash separators
 */
export function normalizeStatus(status: string | null | undefined): string {
    return status?.toUpperCase().replace('_', '-') ?? '';
}

/**
 * Format date string to display format
 * Falls back to original string if formatting fails
 */
export function formatDateDisplay(dateString: string | null | undefined): string {
    if (!dateString) return '-';
    try {
        return formatDate(new Date(dateString));
    } catch {
        return dateString;
    }
}

/**
 * Transform raw diagnosis data into structured format
 * Aggregates visit information and extracts latest status
 */
export function transformData(data: any[]): TransformedDiagnosis[] {
    return data.map((item) => {
        // Create first visit row from initial diagnosis data
        const firstVisit: VisitRow = {
            visitId: item.visitId,
            date: formatDateDisplay(item.visitDate),
            status: item.status,
            origin: item.initialOrigin,
            treatment: item.treatment,
            notes: item.notes,
        };

        // Map follow-up visits if available
        const followUpVisits: VisitRow[] = Array.isArray(item.followUpChildDetails)
            ? item.followUpChildDetails.map((followup: any) => ({
                visitId: followup.finalVisitId,
                date: formatDateDisplay(followup.followUpVisitDate),
                status: followup.diagnosisStatus,
                origin: followup.origin,
                treatment: followup.treatment ?? '-',
                notes: followup.notes ?? '-',
            }))
            : [];

        // Combine all visits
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