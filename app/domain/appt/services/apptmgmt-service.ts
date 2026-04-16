import { facilityConfig } from '@/core/config/facility-config';
import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { ApptDetailsSchema, type ApptDetails } from '@/domain/appt/models/appt-details';
import { ExpiredApptReminderStatusSchema, type ExpiredApptReminderStatus } from '@/domain/appt/models/expired-appt-reminder-status';
import { CancellationReqSchema, CreateApptReqSchema, RescheduleReqSchema, VerifySlotAvailabilityReqSchema, VerifySlotAvailabilityResSchema, type CancellationReq, type CreateApptReq, type RescheduleReq, type VerifySlotAvailabilityReq, type VerifySlotAvailabilityRes } from '@/domain/appt/models/appt-upsert-models';
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema } from '@/domain/appt/models/doctor-slot';
import { ApptListPagedRes, QueryApptListReqSchema, type QueryApptListReq } from '@/domain/appt/models/query-appt-models';
import { QueryDoctorSlotsReqSchema, type QueryDoctorSlotsReq } from '@/domain/appt/models/query-doctor-slots-models';
import { MeetingRealtimeStatusResSchema, type MeetingRealtimeStatusRes } from '@/domain/appt/models/meeting-realtime-status';
import { PagedRes } from '@/domain/common/models/paged-res';
import { appointmentsAvailabilitySearchEndpoint, apptSchedulingPolicyEndpoint, cancelAppointmentEndpoint, captureApptPaymentEndpoint, completeAppointmentEndpoint, confirmAppointmentEndpoint, createAppointmentEndpoint, expiredApptReminderStatusEndpoint, getAppointmentDetailsEndpoint, getApptCancellationPreviewEndpoint, getApptPaymentInfoEndpoint, getLastSuccessfulAppointmentEndpoint, getMeetingRealtimeStatusEndpoint, getOngoingAppointmentEndpoint, getRescheduleHistoryEndpoint, queryAppointmentsEndpoint, reconcileApptPaymentEndpoint, rescheduleAppointmentEndpoint, verifySlotAvailabilityEndpoint } from '@/features/shared/endpoints/apptmgmt';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { z } from 'zod';
import { ApptSchedulingPolicySchema, type ApptSchedulingPolicy } from '../models/appt-configurations';
import { ApptListItemSchema, type ApptListItem } from '../models/appt-list-item';
import { ApptPaymentInfoSchema, type ApptPaymentInfo } from '../models/appt-payment-info';
import { ApptCancellationPreviewSchema, type ApptCancellationPreview } from '../models/cancellation-preview';
import { CaptureApptPaymentReqSchema, type CaptureApptPaymentReq } from '../models/capture-appt-payment';
import { RescheduleHistoryItemSchema, type RescheduleHistoryItem } from '../models/reschedule-history';

// Fetches the appointment scheduling policy configuration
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

// Searches for available doctor slots based on criteria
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

// Creates a new appointment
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

// Queries the list of appointments with pagination/filtering
export async function queryApptList(req: QueryApptListReq): Promise<ResEither<AppError, ApptListPagedRes<ApptListItem>>> {
    try {
        const parsedReq = QueryApptListReqSchema.parse(req);
        const response = await api.client.post(queryAppointmentsEndpoint, parsedReq);
        const result = ApptListPagedRes.fromJsonWithCounts(response.data, ApptListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error listing appointments V2:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getExpiredApptReminderStatus(): Promise<ResEither<AppError, ExpiredApptReminderStatus>> {
    try {
        const response = await api.client.get(expiredApptReminderStatusEndpoint);
        const result = ExpiredApptReminderStatusSchema.parse(response.data);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error fetching expired appointment reminder status:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves details for a specific appointment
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

// Cancels an appointment with a reason
export async function cancelAppointment(apptId: string, req: CancellationReq): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const parsedReq = CancellationReqSchema.parse(req);
        const response = await api.client.post(cancelAppointmentEndpoint(apptId), parsedReq);
        const details = ApptDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error cancelling appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves preview information for a potential cancellation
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

// Reschedules an appointment to a new slot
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

// Confirms a tentative appointment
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

// Completes an appointment
export async function completeAppt(apptId: string): Promise<ResEither<AppError, ApptDetails>> {
    try {
        const res = await api.client.post(completeAppointmentEndpoint(apptId));
        return ResEither.data(ApptDetailsSchema.parse(res.data));
    }
    catch (error) {
        logger.error('Error completing appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves payment details for an appointment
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

// Reconciles appointment payment status with the gateway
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

// Captures payment for an appointment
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

// Retrieves ongoing appointment for the current user
export async function getOngoingAppointment(): Promise<ResEither<AppError, ApptDetails | null>> {
    try {
        const response = await api.client.get(getOngoingAppointmentEndpoint());
        if (response.status === 204 || response.data === null) {
            return ResEither.data(null);
        }
        const details = ApptDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching ongoing appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Verifies if a slot is available for booking
export async function verifySlotAvailability(req: VerifySlotAvailabilityReq): Promise<ResEither<AppError, VerifySlotAvailabilityRes>> {
    try {
        const parsedReq = VerifySlotAvailabilityReqSchema.parse(req);
        const response = await api.client.post(verifySlotAvailabilityEndpoint, parsedReq);
        const result = VerifySlotAvailabilityResSchema.parse(response.data);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error verifying slot availability:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves the complete reschedule history for an appointment
export async function getRescheduleHistory(apptId: string): Promise<ResEither<AppError, RescheduleHistoryItem[]>> {
    try {
        const response = await api.client.get(getRescheduleHistoryEndpoint(apptId));
        const history = z.array(RescheduleHistoryItemSchema).parse(response.data);
        return ResEither.data(history);
    }
    catch (error) {
        logger.error('Error fetching reschedule history:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves the last successful appointment for a patient
// The decision of weather the completed or confirmed appoinment is made in backend
export async function getLastSuccessfulAppointment(patientId: string): Promise<ResEither<AppError, ApptDetails | null>> {
    try {
        const response = await api.client.get(getLastSuccessfulAppointmentEndpoint(patientId));
        if (response.status === 204 || response.data === null) {
            return ResEither.data(null);
        }
        const details = ApptDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching last successful appointment:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches realtime meeting live status for a batch of appointments
export async function getMeetingRealtimeStatus(apptIds: string[]): Promise<ResEither<AppError, MeetingRealtimeStatusRes>> {
    try {
        const response = await api.client.post(getMeetingRealtimeStatusEndpoint, { apptIds });
        const result = MeetingRealtimeStatusResSchema.parse(response.data);
        return ResEither.data(result);
    } catch (error) {
        logger.error('Error fetching meeting realtime status:', error);
        return ResEither.error(parseApiError(error));
    }
}
