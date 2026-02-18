import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { queryAppointmentsForCalendarEndpoint } from "./endpoints";
import { 
    ApiAppointmentSchema, 
    parseCalendarAppointment, 
    extractUniqueDoctors,
    type CalendarAppointment,
    type CalendarDoctor 
} from "./model";

// Request model for querying appointments
interface QueryAppointmentsForCalendarReq {
    pageNumber: number;
    pageSize: number;
    searchQuery?: string;
    doctorIds?: string[];
    statuses?: string[];
    paymentStatuses?: string[];
}

// Response model
interface QueryAppointmentsForCalendarRes {
    appointments: CalendarAppointment[];
    doctors: CalendarDoctor[];
}

// Query appointments for calendar view
export async function queryAppointmentsForCalendar(
    req: QueryAppointmentsForCalendarReq
): Promise<ResEither<AppError, QueryAppointmentsForCalendarRes>> {
    try {
        const response = await api.client.post(queryAppointmentsForCalendarEndpoint(), req);
        
        // Parse and validate the API response
        const apiAppointments = response.data.content.map((item: any) => 
            ApiAppointmentSchema.parse(item)
        );
        
        // Transform to calendar appointments
        const appointments = apiAppointments.map(parseCalendarAppointment);
        
        // Extract unique doctors
        const doctors = extractUniqueDoctors(appointments);
        
        return ResEither.data({ appointments, doctors });
    } catch (error) {
        logger.error("Error querying appointments for calendar:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}