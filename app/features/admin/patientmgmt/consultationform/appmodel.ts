import { z } from 'zod';

// ============ PATIENT REPORT MODEL ============

export const PatientReportSchema = z.object({
    patientUploadedReportId: z.number(),
    reportUrl: z.string(),
    reportType: z.string().nullable(),
    description: z.string().nullable(),
    reportDoneFacilityName: z.string().nullable(),
    reportDoneAt: z.string().nullable(),
});

export type PatientReport = z.infer<typeof PatientReportSchema>;

// ============ APPOINTMENT DATA MODEL ============

export interface AppointmentData {
    appointmentId: number;
    patientId: number;
    appointmentDate: string;
    appointmentTime: string;
    appointmentType: string;
    status: string;
    paymentStatus: string;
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
    appointmentId: z.number(),
    patientId: z.number(),
    aptDate: z.string(),
    status: z.string(),
    startTime: z.string(),
    consultationType: z.string(),
    amount: z.number().nullable(),
    paymentStatus: z.string(),
});

export type AppointmentApiResponse = z.infer<typeof AppointmentApiResponseSchema>;

export const PatientReportsApiResponseSchema = z.array(PatientReportSchema);

export type PatientReportsApiResponse = z.infer<typeof PatientReportsApiResponseSchema>;

// ============ TRANSFORM FUNCTIONS ============

/**
 * Transform appointment API response to AppointmentData format
 */
export function parseAppointmentResponse(
    apiResponse: AppointmentApiResponse,
    reports: PatientReport[]
): AppointmentData {
    return {
        appointmentId: apiResponse.appointmentId,
        patientId: apiResponse.patientId,
        appointmentDate: apiResponse.aptDate,
        appointmentTime: apiResponse.startTime,
        appointmentType: apiResponse.consultationType,
        status: apiResponse.status,
        paymentStatus: apiResponse.paymentStatus,
        amount: apiResponse.amount,
        attachedReports: reports.map(report => ({
            id: report.patientUploadedReportId,
            url: report.reportUrl,
            name: report.reportType || 'Report',
            description: report.description || '',
            facilityName: report.reportDoneFacilityName || 'Unknown Facility',
            reportDoneAt: report.reportDoneAt || 'N/A',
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