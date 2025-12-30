// ============================================
// Appointment Details API Services
// ============================================

import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    AppointmentApiResponseSchema,
    parseAppointmentResponse,
    parsePatientReports,
    type AppointmentData,
} from "./appmodel";
import {
    fetchAppointmentDetailsEndpoint,
    fetchPatientReportsEndpoint,
} from "./appoitnmentendpoint";

// ============ FETCH APPOINTMENT DETAILS ============

export async function fetchAppointmentDetails(
    patientId: number
): Promise<ResEither<AppError, AppointmentData>> {
    try {
        logger.info("Fetching appointment details", { patientId });
        
        // Fetch appointment data
        const appointmentResponse = await api.client.get(
            fetchAppointmentDetailsEndpoint(patientId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw appointment API response:", appointmentResponse.data);
        
        // Parse appointment response
        const appointmentData = AppointmentApiResponseSchema.parse(appointmentResponse.data);
        
        // Fetch patient reports using appointmentId
        let reports: Array<{
            id: number;
            fileName: string | null;
            fileType: string | null;
            uploadDate: string | null;
            fileUrl: string | null;
        }> = [];

        if (appointmentData.appointmentId !== null) {
            try {
                const reportsResponse = await api.client.get(
                    fetchPatientReportsEndpoint(appointmentData.appointmentId),
                    {
                        headers: {
                            'accept': '*/*'
                        }
                    }
                );
                
                logger.info("Raw reports API response:", reportsResponse.data);
                reports = parsePatientReports(reportsResponse.data);
            } catch (reportsError) {
                // Log error but don't fail the entire request if reports fetch fails
                logger.warn("Failed to fetch patient reports", { error: reportsError });
            }
        }
        
        // Transform to AppointmentData format
        const transformedData = parseAppointmentResponse(appointmentData, reports);
        
        logger.info("Appointment details fetched successfully", { 
            appointmentId: transformedData.appointmentId,
            reportsCount: transformedData.attachedReports.length 
        });
        
        return ResEither.data(transformedData);
    } catch (error) {
        logger.error("Error fetching appointment details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============ FETCH PATIENT REPORTS ONLY ============

import { formatDate } from '@/core/utils/date-fmt';

/**
 * Fetch only patient reports for a specific appointment
 * Useful if you already have appointment data and just need reports
 */
export async function fetchPatientReportsOnly(
    appointmentId: number
): Promise<ResEither<AppError, Array<{
    id: number;
    url: string;
    name: string;
    description: string;
    facilityName: string;
    reportDoneAt: string;
}>>> {
    try {
        logger.info("Fetching patient reports", { appointmentId });
        
        const response = await api.client.get(
            fetchPatientReportsEndpoint(appointmentId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw reports API response:", response.data);
        
        const reports = parsePatientReports(response.data);
        const transformedReports = reports.map(report => ({
            id: report.id,
            url: report.fileUrl || '',
            name: report.fileName || 'Report',
            description: report.fileType || '',
            facilityName: 'Patient Uploaded',
            reportDoneAt: report.uploadDate ? formatDate(new Date(report.uploadDate)) : 'N/A',
        }));
        
        logger.info("Patient reports fetched successfully", { 
            count: transformedReports.length 
        });
        
        return ResEither.data(transformedReports);
    } catch (error) {
        logger.error("Error fetching patient reports:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}