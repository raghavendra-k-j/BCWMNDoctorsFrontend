import { z } from 'zod';

// ============ PATIENT REPORT MODEL ============

export const PatientReportSchema = z.object({
    id: z.number(),
    fileName: z.string().nullable(),
    fileType: z.string().nullable(),
    uploadDate: z.string().nullable(),
    fileUrl: z.string().nullable(),
});

export type PatientReport = z.infer<typeof PatientReportSchema>;

// ============ APPOINTMENT DATA MODEL ============

export interface AppointmentData {
    appointmentId: number | null;
    patientId: string | null;
    appointmentDate: string | null;
    appointmentTime: string | null;
    consultationType: string | null;
    status: string | null;
    paymentStatus: string | null;
    amount: number | null;
    attachedReports: Array<{
        id: number;
        url: string;
        name: string;
        description: string;
        facilityName: string;
        reportDoneAt: string;
    }>;
    reasonForConsultation?: string;
}

// ============ API RESPONSE MODELS ============

export const AppointmentApiResponseSchema = z.object({
    appointmentId: z.number().nullable(),
    patientId: z.union([z.string(), z.number()]).nullable().transform(val => val ? String(val) : null),
    aptDate: z.string().nullable(),
    status: z.string().nullable(),
    startTime: z.string().nullable(),
    consultationType: z.string().nullable(),
    amount: z.number().nullable(),
    paymentStatus: z.string().nullable(),
    reason: z.string().nullable(),
});

export type AppointmentApiResponse = z.infer<typeof AppointmentApiResponseSchema>;

export const PatientReportsApiResponseSchema = z.array(PatientReportSchema);

export type PatientReportsApiResponse = z.infer<typeof PatientReportsApiResponseSchema>;

// ============ TRANSFORM FUNCTIONS ============

import { formatDate, formatTime } from '@/core/utils/date-fmt';

/**
 * Transform appointment API response to AppointmentData format
 * Extracts date and time from startTime field
 */
export function parseAppointmentResponse(
    apiResponse: AppointmentApiResponse,
    reports: PatientReport[]
): AppointmentData {
    // Parse startTime to extract date and time
    let appointmentDate: string | null = null;
    let appointmentTime: string | null = null;

    if (apiResponse.startTime) {
        try {
            const startTimeDate = new Date(apiResponse.startTime);
            appointmentDate = formatDate(startTimeDate);
            appointmentTime = formatTime(startTimeDate);
        } catch (error) {
            console.error('Error parsing startTime:', error);
        }
    }

    // Use aptDate if available, otherwise use parsed date from startTime
    const finalDate = apiResponse.aptDate || appointmentDate;

    return {
        appointmentId: apiResponse.appointmentId,
        patientId: apiResponse.patientId,
        appointmentDate: finalDate,
        appointmentTime: appointmentTime,
        consultationType: apiResponse.consultationType,
        status: apiResponse.status,
        paymentStatus: apiResponse.paymentStatus,
        reasonForConsultation: apiResponse.reason || undefined,
        amount: apiResponse.amount,
        attachedReports: reports.map(report => ({
            id: report.id,
            url: report.fileUrl || '',
            name: report.fileName || 'Report',
            description: report.fileType || '',
            facilityName: 'Patient Uploaded', // Default since not in API
            reportDoneAt: report.uploadDate ? formatDate(new Date(report.uploadDate)) : 'N/A',
        })),
    };
}

/**
 * Parse patient reports array from API
 */
export function parsePatientReports(apiResponse: unknown): PatientReport[] {
    try {
        return PatientReportsApiResponseSchema.parse(apiResponse);
    } catch (error) {
        console.error('Error parsing patient reports:', error);
        return [];
    }
}