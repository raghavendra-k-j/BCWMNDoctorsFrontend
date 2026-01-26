import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { ApptDetailsSchema, type ApptDetails } from '@/domain/appt/models/appt-details';
import { ApptListItemSchema, type ApptListItem } from '@/domain/appt/models/appt-list-item';
import { CreateApptReqSchema, RescheduleReqSchema, type CancellationReq, type CreateApptReq, type RescheduleReq } from '@/domain/appt/models/appt-upsert-models';
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema } from '@/domain/appt/models/doctor-slot';
import { QueryApptsReqSchema, type QueryApptsReq } from '@/domain/appt/models/query-appt-models';
import { QueryDoctorSlotsReqSchema, type QueryDoctorSlotsReq } from '@/domain/appt/models/query-doctor-slots-models';
import { PagedRes } from '@/domain/common/models/paged-res';
import { appointmentsAvailabilitySearchEndpoint, apptSchedulingPolicyEndpoint, cancelAppointmentEndpoint, captureApptPaymentEndpoint, confirmAppointmentEndpoint, createAppointmentEndpoint, getAppointmentDetailsEndpoint, getApptCancellationPreviewEndpoint, getApptPaymentInfoEndpoint, queryAppointmentsEndpoint, reconcileApptPaymentEndpoint, rescheduleAppointmentEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { ApptSchedulingPolicySchema, type ApptSchedulingPolicy } from '../models/appt-configurations';
import { ApptPaymentInfoSchema, type ApptPaymentInfo } from '../models/appt-payment-info';
import { ApptCancellationPreviewSchema, type ApptCancellationPreview } from '../models/cancellation-preview';
import { CaptureApptPaymentReqSchema, type CaptureApptPaymentReq } from '../models/capture-appt-payment';
import { facilityConfig } from '@/core/config/facility-config';

export async function getApptSchedulingPolicy(): Promise<ResEither<AppError, ApptSchedulingPolicy>> {
    try {
        const response = await api.client.get(apptSchedulingPolicyEndpoint);
        const configurations = ApptSchedulingPolicySchema.parse(response.data);
        return ResEither.data(configurations);
    }
    catch (error) {
        logger.error('Error fetching appointment scheduling policy:', error);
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
        const details = ApptDetailsSchema.parse(response.data);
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
        const details = ApptDetailsSchema.parse(response.data);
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
        const paymentDetails = ApptPaymentInfoSchema.parse(response.data);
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
        const details = ApptDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error cancelling appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getCancellationPreview(apptId: string): Promise<ResEither<AppError, ApptCancellationPreview>> {
    try {
        const response = await api.client.get(getApptCancellationPreviewEndpoint(apptId));
        const ctx = ApptCancellationPreviewSchema.parse(response.data);
        return ResEither.data(ctx);
    }
    catch (error) {
        logger.error('Error fetching cancellation preview:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function rescheduleAppointment(apptId: string, req: RescheduleReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = RescheduleReqSchema.parse(req);
        const response = await api.client.post(rescheduleAppointmentEndpoint(apptId), parsedReq);
        const details = ApptDetailsSchema.parse(response.data);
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
        return ResEither.data(ApptDetailsSchema.parse(res.data));
    }
    catch (error) {
        logger.error('Error confirming appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/**
 * Reconcile appt payment status from the payment gateway.
 * Fetches and updates the latest payment status for the appointment.
 */
export async function reconcileApptPayment(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(reconcileApptPaymentEndpoint(apptId), {
            facilityId: facilityConfig.facilityId,
            apptId: apptId,
        });
        return ResEither.data(ApptDetailsSchema.parse(res.data));
    }
    catch (error) {
        logger.error('Error reconciling payment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/**
 * After successful payment, sends the payment details to the backend to update the appointment status.
 */
export async function captureApptPayment(apptId: string, payload: CaptureApptPaymentReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = CaptureApptPaymentReqSchema.parse(payload);
        const res = await api.client.post(captureApptPaymentEndpoint(apptId), parsedReq);
        return ResEither.data(ApptDetailsSchema.parse(res.data));
    }
    catch (error) {
        logger.error('Error capturing payment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}