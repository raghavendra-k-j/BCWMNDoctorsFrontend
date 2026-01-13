import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { ApptDetails } from '@/domain/appt/models/appt-details';
import { ApptListItemSchema, type ApptListItem } from '@/domain/appt/models/appt-list-item';
import { CreateApptReqSchema, RescheduleReqSchema, type CancellationReq, type CreateApptReq, type RescheduleReq } from '@/domain/appt/models/appt-upsert-models';
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema } from '@/domain/appt/models/doctor-slot';
import { QueryApptsReqSchema, type QueryApptsReq } from '@/domain/appt/models/query-appt-models';
import { QueryDoctorSlotsReqSchema, type QueryDoctorSlotsReq } from '@/domain/appt/models/query-doctor-slots-models';
import { PagedRes } from '@/domain/common/models/paged-res';
import { appointmentsAvailabilitySearchEndpoint, apptConfigurationsEndpoint, cancelAppointmentEndpoint, capturePaymentEndpoint, confirmAppointmentEndpoint, createAppointmentEndpoint, getAppointmentDetailsEndpoint, getApptPaymentInfoEndpoint, getCancellationContextEndpoint, queryAppointmentsEndpoint, rescheduleAppointmentEndpoint, syncPaymentStatusEndpoint, captureApptPaymentEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { ApptConfigurationsSchema, type ApptConfigurations } from '../models/appt-configurations';
import { ApptPaymentInfo } from '../models/appt-payment-info';
import { CancellationContextSchema, type CancellationContext } from '../models/cancellation-context';
import type { CaptureApptPaymentReq } from '../models/capture-appt-payment';

const STATIC_AUTH_TOKEN = "Bearer eyJhbGciOiJIUzM4NCJ9.eyJpc3MiOiJ3bW5oZWFsdGhjYXJlIiwic3ViIjoiNiIsImlhdCI6MTc2ODI4MjAyMSwiZXhwIjoxNzY4MzI1MjIxLCJ1c2VyVHlwZSI6IlNUQUZGIiwiZmFjaWxpdHlJZCI6MSwidXNlcklkIjo2LCJzZXNzaW9uSWQiOjIyOSwic2Vzc2lvblNlY3JldEtleSI6ImNlZGUxYzg0M2FhMDRhY2JiY2Q4NTlhYzM3MTRmM2FhIn0.ChaoCwRQBENaotAkKi6IhrM_ZBkDmQeBO9Vl2XqaOj-UjGo6mvGt_k_-MJadZuJa";

export async function getApptConfigurations(): Promise<ResEither<AppError, ApptConfigurations>> {
    try {
        const response = await api.client.get(apptConfigurationsEndpoint, {
            headers: {
                "Authorization": STATIC_AUTH_TOKEN
            }
        });
        const configurations = ApptConfigurationsSchema.parse(response.data);
        return ResEither.data(configurations);
    }
    catch (error) {
        logger.error('Error fetching appointment configurations:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function queryAppointmentsAvailabilitySearch(req: QueryDoctorSlotsReq): Promise<ResEither<AppError, PagedRes<DoctorSlotListItem>>> {
    try {
        const parsedReq = QueryDoctorSlotsReqSchema.parse(req);
        const response = await api.client.post(appointmentsAvailabilitySearchEndpoint, parsedReq, {
            headers: {
                "Authorization": STATIC_AUTH_TOKEN
            }
        });
        const result = PagedRes.fromJson(response.data, DoctorSlotListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying doctor slots:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function createAppointment(req: CreateApptReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = CreateApptReqSchema.parse(req);
        const response = await api.client.post(createAppointmentEndpoint, parsedReq);
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error creating appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function queryAppts(req: QueryApptsReq): Promise<ResEither<AppError, PagedRes<ApptListItem>>> {
    try {
        const parsedReq = QueryApptsReqSchema.parse(req);
        const response = await api.client.post(queryAppointmentsEndpoint, parsedReq);
        const result = PagedRes.fromJson(response.data, ApptListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying appointments:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getApptDetails(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const response = await api.client.get(getAppointmentDetailsEndpoint(apptId));
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching appointment details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getApptPaymentDetails(apptId: string): Promise<ResEither<AppError, ApptPaymentInfo>> {
    try {
        const response = await api.client.get(getApptPaymentInfoEndpoint(apptId));
        const paymentDetails = ApptPaymentInfo.fromJson(response.data);
        return ResEither.data(paymentDetails);
    }
    catch (error) {
        logger.error('Error fetching appointment payment details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function cancelAppointment(apptId: string, req: CancellationReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const response = await api.client.post(cancelAppointmentEndpoint(apptId), req);
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error cancelling appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getCancellationContext(apptId: string): Promise<ResEither<AppError, CancellationContext>> {
    try {
        const response = await api.client.get(getCancellationContextEndpoint(apptId));
        const ctx = CancellationContextSchema.parse(response.data);
        return ResEither.data(ctx);
    }
    catch (error) {
        logger.error('Error fetching cancellation context:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function rescheduleAppointment(apptId: string, req: RescheduleReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = RescheduleReqSchema.parse(req);
        const response = await api.client.post(rescheduleAppointmentEndpoint(apptId), parsedReq);
        const details = ApptDetails.fromJson(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error rescheduling appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function confirmAppointment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(confirmAppointmentEndpoint(apptId));
        return ResEither.data(ApptDetails.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error confirming appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


//TODO: Remove this method, since it belongs to unused code
/**
 * Capture payment status from the payment gateway (LaserPay/Razorpay).
 * This endpoint fetches the latest payment status from the PG and updates
 * the appointment status accordingly (confirms if paid).
 */
export async function capturePayment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(capturePaymentEndpoint(apptId));
        return ResEither.data(ApptDetails.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error capturing payment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * Sync payment status from the payment gateway.
 * Fetches and updates the latest payment status for the appointment.
 */
export async function syncPaymentStatus(apptId: string): Promise<ResEither<AppError, ApptPaymentInfo>> {
    try {
        const res = await api.client.post(syncPaymentStatusEndpoint(apptId));
        return ResEither.data(ApptPaymentInfo.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error syncing payment status:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/**
 * After successful payment, sends the payment details to the backend to update the appointment status.
 */
export async function captureApptPayment(apptId: string, payload: CaptureApptPaymentReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(captureApptPaymentEndpoint(apptId), payload);
        return ResEither.data(ApptDetails.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error capturing payment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}