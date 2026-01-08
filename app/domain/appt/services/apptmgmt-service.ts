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
import { appointmentsAvailabilitySearchEndpoint, apptConfigurationsEndpoint, apptPaymentConfigEndpoint, cancelAppointmentEndpoint, capturePaymentEndpoint, confirmAppointmentEndpoint, createAppointmentEndpoint, getAppointmentDetailsEndpoint, getApptPaymentInfoEndpoint, getCancellationContextEndpoint, paymentCompletedEndpoint, queryAppointmentsEndpoint, rescheduleAppointmentEndpoint, syncPaymentStatusEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { ApptConfigurationsSchema, type ApptConfigurations } from '../models/appt-configurations';
import { ApptPaymentConfigSchema, type ApptPaymentConfig } from '../models/appt-payment-config';
import { ApptPaymentInfo } from '../models/appt-payment-info';
import { CancellationContextSchema, type CancellationContext } from '../models/cancellation-context';

export async function getApptConfigurations(): Promise<ResEither<AppError, ApptConfigurations>> {
    try {
        const response = await api.client.get(apptConfigurationsEndpoint);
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
        const response = await api.client.post(appointmentsAvailabilitySearchEndpoint, parsedReq);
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
 * Fetches payment gateway configuration (key, base URL, theme color).
 */
export async function getApptPaymentConfig(): Promise<ResEither<AppError, ApptPaymentConfig>> {
    try {
        const response = await api.client.get(apptPaymentConfigEndpoint);
        const config = ApptPaymentConfigSchema.parse(response.data);
        return ResEither.data(config);
    }
    catch (error) {
        logger.error('Error fetching payment config:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/** Payload for Razorpay payment success response */
export type PaymentCompletedPayload = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
};

/**
 * Sends the Razorpay payment success response to backend for verification.
 */
export async function paymentCompleted(
    apptId: string,
    payload: PaymentCompletedPayload
): Promise<ResEither<AppError, ApptPaymentInfo>> {
    try {
        const res = await api.client.post(paymentCompletedEndpoint(apptId), payload);
        return ResEither.data(ApptPaymentInfo.fromJson(res.data));
    }
    catch (error) {
        logger.error('Error completing payment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}